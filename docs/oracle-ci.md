# Oracle access from CI

How the CI job `oracle` gets `NIBBLES.BAS` and `QBASIC.EXE` ([ADR 0018](decisions/0018-real-oracle-in-ci-from-s3.md)).
The files are Microsoft's. They are never in git, an issue, a PR, a log, an artifact or a cache
([ADR 0009](decisions/0009-source-and-assets.md)). Risks are in [SECURITY.md](../SECURITY.md).

## Parts

| Part | Where | What |
|---|---|---|
| Stack template | [infra/oracle-stack.yaml](../infra/oracle-stack.yaml) | Bucket, the GitHub OIDC provider (only when the account has none), the CI role |
| Bucket | `qbasic-nibbles-port-oracle-<account id>`, eu-west-2 | Private, all public access blocked, encrypted (SSE-S3), versioned, plain HTTP denied. Holds two keys: `NIBBLES.BAS` and `QBASIC.EXE` |
| Role | `qbasic-nibbles-port-ci-oracle` | Trusted for this repository's `pull_request` runs and pushes to `main`, and nothing else. The trust names the repository by its immutable subject (owner and repository ids, parameter `GitHubSubjectPrefix`), because this repository uses immutable OIDC subjects. Its only right is `s3:GetObject` on the two keys. It cannot list the bucket, read another key or write |
| Workflow | [.github/workflows/oracle.yml](../.github/workflows/oracle.yml) | Job `oracle`. Downloads the files to the runner temp folder, checks them against [oracle/files.sha256](../oracle/files.sha256), builds [oracle/Dockerfile](../oracle/Dockerfile), runs [oracle/run-probe.sh](../oracle/run-probe.sh), deletes the files |
| Workflow test | [tools/oracle-workflow.test.ts](../tools/oracle-workflow.test.ts) | Fails if the workflow uploads, caches, traces or prints the files, uses `pull_request_target`, or gives `id-token: write` to anything but the job `oracle` |

Until build item B3 ([#6](https://github.com/MikeSherman/qbasic-nibbles-port/issues/6)) the job runs one probe program
in real QBasic and checks the line it writes. The image holds no Node yet.

## Owner step

Set the repository secret `ORACLE_ROLE_ARN` to the `CiRoleArn` output of the stack. It is a secret, not a variable, because GitHub masks a secret in the job log and prints a variable as it is. The ARN holds the AWS account id, which stays out of the repository and the log:

```sh
gh secret set ORACLE_ROLE_ARN --repo MikeSherman/qbasic-nibbles-port
```

`gh` asks for the value. Paste `arn:aws:iam::<account-id>:role/qbasic-nibbles-port-ci-oracle` with the real account id. Do not pass it with `--body`: that keeps it in the shell history.

The job fails on a pull request from this repository while the secret is empty. It masks the ARN and the account id before anything else runs, and the workflow test fails if the ARN could be printed.

## Deploy and update

The template sha256 is the check that the deployed stack equals the file on `main`:

| Template | sha256 |
|---|---|
| `infra/oracle-stack.yaml` | `fbb9bbc7c699be173aa2c21f333e2af770096a6649a72ef1af155aa63ee9eada` |

The stack `qbasic-nibbles-port-oracle` was created and updated from the PR branch. If the file on `main` differs from that hash,
update the stack from `main`:

```sh
aws cloudformation deploy --region eu-west-2 --stack-name qbasic-nibbles-port-oracle \
  --template-file infra/oracle-stack.yaml --capabilities CAPABILITY_NAMED_IAM \
  --parameter-overrides CreateOidcProvider=true \
  PermissionsBoundaryArn=arn:aws:iam::<account-id>:policy/qbasic-nibbles-port-ci-boundary
```

`CreateOidcProvider=true` keeps the provider that this stack made. An account holds one provider per URL: in an account
that already has one, deploy with `CreateOidcProvider=false` (check with `aws iam list-open-id-connect-providers`).
CloudFormation cannot reuse an existing provider on its own, which is why this is a parameter.

## Upload the two files

Only to this bucket. Read them from the repository root of the owner's checkout, never from a copy inside git:

```sh
aws s3 cp NIBBLES.BAS s3://qbasic-nibbles-port-oracle-<account id>/NIBBLES.BAS
aws s3 cp QBASIC.EXE s3://qbasic-nibbles-port-oracle-<account id>/QBASIC.EXE
```

After a change to either file, update `oracle/files.sha256` in the same PR (`shasum -a 256 NIBBLES.BAS QBASIC.EXE`).
A hash of a public file is safe to commit. The job fails when a downloaded file does not match.

## What to know

- Fork PRs get no OIDC token and no AWS, so `oracle` is skipped for them. GitHub reports a skipped job as Success and
  does not block a merge on it, even when it is required ([GitHub docs](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/using-conditions-to-control-job-execution)). The owner reviews a fork PR and reruns `oracle` from a branch of this repository before merge.
- A Dependabot PR gets Dependabot secrets, not Actions secrets ([GitHub docs](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/automating-dependabot-with-github-actions)), so `ORACLE_ROLE_ARN` would be empty. The job is skipped for it (`if:` tests `user.login != 'dependabot[bot]'`), and the skip shows as passing, like a fork's. The owner decides whether a bump needs an oracle run and, if so, pushes the same change on a branch of this repository.
- Anyone who can push a branch to this repository can change the workflow and copy the files out before merge. The test
  catches the obvious ways, not all. The files are also public online. This risk is accepted in ADR 0018.
- If the repository is moved to another owner or the subject setting changes, read the new prefix with `gh api repos/MikeSherman/qbasic-nibbles-port/actions/oidc/customization/sub` and update the stack with `GitHubSubjectPrefix=<prefix>`.
- A `workflow_dispatch`, a tag run or another repository gets no role.
- Undo: empty the bucket (all versions), then delete the stack `qbasic-nibbles-port-oracle`.

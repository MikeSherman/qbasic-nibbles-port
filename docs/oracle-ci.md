# Oracle access from CI

How the CI job `oracle` gets `NIBBLES.BAS` and `QBASIC.EXE` ([ADR 0018](decisions/0018-real-oracle-in-ci-from-s3.md)).
The files are Microsoft's. They are never in git, an issue, a PR, a log, an artifact or a cache
([ADR 0009](decisions/0009-source-and-assets.md)). Risks are in [SECURITY.md](../SECURITY.md).

## Parts

| Part | Where | What |
|---|---|---|
| Stack template | [infra/oracle-stack.yaml](../infra/oracle-stack.yaml) | Bucket, the GitHub OIDC provider (only when the account has none), the CI role |
| Bucket | `qbasic-nibbles-port-oracle-<account id>`, eu-west-2 | Private, all public access blocked, encrypted (SSE-S3), versioned, plain HTTP denied. Holds two keys: `NIBBLES.BAS` and `QBASIC.EXE` |
| Role | `qbasic-nibbles-port-ci-oracle` | Trusted for this repository's `pull_request` runs and pushes to `main`, and nothing else. Its only right is `s3:GetObject` on the two keys. It cannot list the bucket, read another key or write |
| Workflow | [.github/workflows/oracle.yml](../.github/workflows/oracle.yml) | Job `oracle`. Downloads the files to the runner temp folder, checks them against [oracle/files.sha256](../oracle/files.sha256), builds [oracle/Dockerfile](../oracle/Dockerfile), runs [oracle/run-probe.sh](../oracle/run-probe.sh), deletes the files |
| Workflow test | [tools/oracle-workflow.test.ts](../tools/oracle-workflow.test.ts) | Fails if the workflow uploads, caches, traces or prints the files, uses `pull_request_target`, or gives `id-token: write` to anything but the job `oracle` |

Until build item B3 ([#6](https://github.com/MikeSherman/qbasic-nibbles-port/issues/6)) the job runs one probe program
in real QBasic and checks the line it writes. The image holds no Node yet.

## Owner step

Set the repository variable `ORACLE_ROLE_ARN` to the `CiRoleArn` output of the stack:

```sh
gh variable set ORACLE_ROLE_ARN --repo MikeSherman/qbasic-nibbles-port --body arn:aws:iam::<account-id>:role/qbasic-nibbles-port-ci-oracle
```

The job fails on a pull request from this repository while the variable is empty.

## Deploy and update

The template sha256 is the check that the deployed stack equals the file on `main`:

| Template | sha256 |
|---|---|
| `infra/oracle-stack.yaml` | `f4661bd72edbe085c2902143fcc679a125cb101504fbc57c7f41f02553b09cc9` |

The stack `qbasic-nibbles-port-oracle` was created from the PR branch. If the file on `main` differs from that hash,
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

- Fork PRs get no OIDC token and no AWS, so `oracle` is skipped for them. GitHub counts a skipped required check as
  passing, so a fork PR always needs the owner's review and a rerun by a maintainer before merge.
- Anyone who can push a branch to this repository can change the workflow and copy the files out before merge. The test
  catches the obvious ways, not all. The files are also public online. This risk is accepted in ADR 0018.
- A `workflow_dispatch`, a tag run or another repository gets no role.
- Undo: empty the bucket (all versions), then delete the stack `qbasic-nibbles-port-oracle`.

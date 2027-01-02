# 0018. Real oracle in CI from S3

- Status: accepted
- Date: 2026-12-31
- Amended: 2027-01-01, before the first release: the owner accepted the copy-out risk and the fork-PR skip stated below.
- Built: partly. Build item B0b ([#12](https://github.com/MikeSherman/qbasic-nibbles-port/issues/12)) made the bucket, role and OIDC provider ([infra/oracle-stack.yaml](../../infra/oracle-stack.yaml), [docs/oracle-ci.md](../oracle-ci.md)), the `oracle` job with one probe program, and the workflow test. The fixtures and the QA scripts come with B3 ([#6](https://github.com/MikeSherman/qbasic-nibbles-port/issues/6)); until then the job only checks the probe marker.
- Amended: 2027-01-01, with B0b: an agent may upload the two files to the bucket and nowhere else; the owner sets the repository secret `ORACLE_ROLE_ARN`.

## Context

The real oracle is only useful if every PR from this repository runs it, and it needs two files that cannot be in git.

## Decision

A private S3 bucket (block public access, SSE, versioning) holds `NIBBLES.BAS` and `QBASIC.EXE`. A GitHub OIDC role, trusted only for this repo's `pull_request` and `main` push events, may only `s3:GetObject` those two keys. CI job `oracle` (Linux x86 runner, pinned DOSBox-X in a pinned container image, `xvfb-run`) downloads them to the runner temp dir, runs every fixture script and the QA scripts, compares hashes, and deletes them. It never uploads them as artifacts, caches or logs, and never prints their bytes; a test greps the workflow for `upload-artifact` and `cache` paths that could hold them. Fork PRs get no OIDC token and no AWS, so `oracle` is skipped for them. GitHub reports a skipped job as Success and does not block a merge on it, even when it is required ([docs](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/using-conditions-to-control-job-execution)), so the owner reviews a fork PR and reruns `oracle` from a branch of this repository before merge. A Dependabot PR gets no Actions secrets ([docs](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/automating-dependabot-with-github-actions)), so `oracle` is skipped for it the same way; the owner decides whether the bump needs an oracle run and, if so, pushes the same change on a branch of this repository. Accepted risk, stated honestly here and in `SECURITY.md`: the job runs before merge, so a malicious PR from this repo could copy the files out; the files are also public online, and the copyright risk is the owner's call, not legal advice. Merge review does not protect the files. Linux x86 gave the same frame hashes as macOS for two sister-project games (DOSBox-X 2026.12.01 on macOS arm64; Debian DOSBox-X 2025.02.01 in Docker).

## Consequences

- Good: Every PR from this repository can run against the real QBasic, with no copy of the files in git.
- Bad: A PR from this repository can copy the files out before merge, and merge review does not stop it. It needs an AWS account, a bucket and a role. See the status line for what is built.

# Security Policy

## Reporting a vulnerability

Please report security problems privately. Do not open a public issue.

Use GitHub private vulnerability reporting: on the repository page, open the **Security** tab
and choose **Report a vulnerability**
([how it works](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)).
If that option is not available, contact the repository owner through GitHub.

Include what you found, the steps to reproduce it, and the commit or version you tested. This
is a single-maintainer project. Expect an acknowledgement within about a week and no guaranteed
fix time.

## Scope

The repository is a browser game (static page, no server, no user data) plus Node tools that run DOSBox-X
locally and, later, in CI. Relevant reports: a flaw in the workflows, the build or the tools; a secret in the files or
history; a way to get Microsoft's files out of the oracle job.

### The oracle job and Microsoft's files (ADR 0018)

The CI job `oracle` downloads `NIBBLES.BAS` and `QBASIC.EXE` from a private bucket through a
GitHub OIDC role that can only read those two keys, runs a probe program in DOSBox-X (the fixtures follow in build item B3, [#6](https://github.com/MikeSherman/qbasic-nibbles-port/issues/6)), and deletes the files. It never uploads them
as artifacts, caches or logs, and `tools/oracle-workflow.test.ts` checks the workflow for that ([docs/oracle-ci.md](docs/oracle-ci.md)). The bucket blocks public access, uses encryption and versioning, and the role can read only those two keys. Anyone with write access to this repository can trigger the job; forks cannot. Fork PRs get no OIDC token, so the job is
skipped for them. GitHub shows a skipped job as passing and does not block a merge on it, even when it is required ([docs](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/using-conditions-to-control-job-execution)), so the owner reviews a fork PR and reruns `oracle` from a branch of this repository before merge. A Dependabot PR gets no Actions secrets, so `oracle` is skipped for it in the same way.

Accepted risk: the job runs before merge, so a malicious PR from a branch of this repository could copy the files
out. Merge review does not protect them. The files are also public online. The copyright risk is the owner's
decision and this is not legal advice. Workflow and CI changes need the owner's approval, as do the ruleset, the verify and QA agent docs, ADRs 0010, 0011, 0017 and 0018, and the licence ([ADR 0011](docs/decisions/0011-agents-merge-after-a-pass.md), [AGENTS.md](AGENTS.md#repo-only-rules)).

## Supported versions

The latest release and `main` get fixes. Older releases do not. Update this table at each release.

| Version | Supported |
|---|---|
| `main` | yes |

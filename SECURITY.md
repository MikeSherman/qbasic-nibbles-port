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
locally and in CI. Relevant reports: a flaw in the workflows, the build or the tools; a secret in the files or
history; a way to get Microsoft's files out of the oracle job.

### The oracle job and Microsoft's files (ADR 0018)

The CI job `oracle`, once it exists, downloads `NIBBLES.BAS` and `QBASIC.EXE` from a private bucket through a
GitHub OIDC role that can only read those two keys, runs the fixtures, and deletes the files. It never uploads them
as artifacts, caches or logs, and a test checks the workflow for that. Fork PRs get no OIDC token, so the job is
skipped for them, and a skipped `oracle` counts as not passed until a maintainer reruns it.

Accepted risk: the job runs before merge, so a malicious PR from a branch of this repository could copy the files
out. Merge review does not protect them. The files are also public online. The copyright risk is the owner's
decision and this is not legal advice. Workflow and CI changes need the owner's approval (ADR 0011).

## Supported versions

The latest release and `main` get fixes. Older releases do not. Update this table at each release.

| Version | Supported |
|---|---|
| `main` | yes |

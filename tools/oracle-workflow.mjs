// The `oracle` workflow handles Microsoft's files (ADR 0018). findWorkflowProblems() takes the text of
// .github/workflows/oracle.yml and returns what could send the files out of the runner, or widen who may reach AWS.
// Tested by tools/oracle-workflow.test.ts. It reads this one workflow only: other workflows may use caches and artifacts.
// shortcut: line and pattern checks, not a YAML parse; an upload tool or a spelling the list does not know could slip
// past, so review the workflow by eye too. Upgrade to a YAML parser when the workflow grows past a few steps.

/** @param {string} text @returns {string[]} */
export function findWorkflowProblems(text) {
  const lines = text.split('\n').map((l) => l.replace(/(^|\s)#.*$/, ''));
  const code = lines.join('\n');
  const problems = [];
  const ban = (re, why) => {
    if (re.test(code)) problems.push(why);
  };
  ban(/upload-artifact/, 'uses upload-artifact');
  ban(/actions\/cache|cache-to|cache-from|^\s*cache\s*:/m, 'uses a cache');
  ban(/pull_request_target/, 'uses pull_request_target');
  ban(/\bset\s+(-\w*x|[^\n]*-o\s+xtrace)|\b(ba|da|z)?sh\s+-\w*x/, 'turns on shell tracing (set -x, sh -x, xtrace)');
  ban(/\bcurl\b[^\n]*\s(-T|--upload-file|-F|--form|--data-binary|-d)\b/, 'uploads with curl');
  ban(/\bgh\s+(release\s+upload|gist\s+create|api)\b/, 'uploads with gh');
  ban(/(^|[\s;&|(])(python3?|node|perl|ruby)\s/, 'runs a script interpreter (it could print or send a file)');
  ban(/\b(cat|tee|xxd|od|hexdump|base64|strings|head|tail|less|more)\b[^\n|]*(NIBBLES|QBASIC|ORACLE_DIR)/i, 'prints or copies a Microsoft file');
  // the source of aws s3 cp/mv/sync must be an s3:// URL: a local source would be an upload
  ban(/\baws\s+s3\s+(cp|mv|sync)\s+(?:-\S*[ \t]+)*(?!["']?s3:\/\/)[^\s-]/, 'copies from a local path with aws s3 (an upload)');
  ban(/\baws\s+s3api\s+put-object|\baws\s+s3\s+(presign|website)\b/, 'writes or shares an object');
  ban(/docker\s+(push|login)|docker\/(build-push|login)-action/, 'pushes or logs in to a registry');

  if (/^ {6}\w+:.*\$\{\{\s*runner\./m.test(code)) problems.push('uses the runner context in the job env (GitHub rejects the file; use a step env)');
  if (/vars\.ORACLE_ROLE_ARN/.test(code)) problems.push('reads ORACLE_ROLE_ARN from a variable: a variable is printed unmasked in the log, use a secret');
  if (!/add-mask::\$ORACLE_ROLE_ARN/.test(code) || !/add-mask::\$\(cut[^\n]*ORACLE_ROLE_ARN/.test(code)) problems.push('does not mask the role ARN and its account id (::add-mask::)');
  if (lines.some((l) => /\b(echo|printf)\b[^\n]*\$\{?(ORACLE_ROLE_ARN|account)\b/.test(l) && !/add-mask::/.test(l))) problems.push('can echo the role ARN or account id unmasked (echo/printf)');
  const ifLine = code.match(/^\s{4}if:([\s\S]*?)(?=^\s{4}[\w-]+:)/m)?.[1] ?? '';
  if (!/github\.event\.pull_request\.user\.login\s*!=\s*'dependabot\[bot\]'/.test(ifLine)) problems.push('the job can run for a Dependabot PR (Dependabot runs get no Actions secrets; add user.login != dependabot[bot] to the job if)');
  if (!/head\.repo\.full_name\s*==\s*github\.repository/.test(ifLine)) problems.push('the job can run for a fork PR (the job if must compare head.repo.full_name with github.repository)');
  if (!/^\s{2}oracle:\s*$/m.test(code)) problems.push('has no job named exactly oracle');
  if (/^\s{2}(?!oracle:)[A-Za-z0-9_-]+:\s*$/m.test(code.slice(code.indexOf('\njobs:')))) problems.push('has a job besides oracle');
  const idToken = code.match(/id-token\s*:\s*write/g) ?? [];
  if (idToken.length !== 1) problems.push(`has ${idToken.length} id-token: write lines, expected 1`);
  const jobStart = code.search(/^\s{2}oracle:\s*$/m);
  const idTokenAt = code.search(/id-token\s*:\s*write/);
  if (jobStart < 0 || idTokenAt < jobStart) problems.push('id-token: write is not inside the oracle job');
  if (!/^\s*pull_request\s*:\s*$/m.test(code)) problems.push('does not run on pull_request');
  if (/pull_request\s*:\s*\n\s+branches/.test(code)) problems.push('filters pull_request by branches');
  if (/workflow_dispatch|schedule\s*:/.test(code)) problems.push('has a trigger the role does not trust (workflow_dispatch or schedule)');
  return problems;
}

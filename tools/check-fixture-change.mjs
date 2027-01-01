// A parity gate must not be made to pass by editing its fixture or hash (docs/agents/parity-gates.md).
// This fails a pull request that changes a gate fixture or a gate test, unless the PR carries the
// `fixture-change` label, which says the gate change is the point of the PR.
// usage: git diff --name-only --no-renames <base> <head> | FIXTURE_CHANGE_LABEL=true|false node tools/check-fixture-change.mjs
// Tested by tools/check-fixture-change.test.ts. Pattern list copied in shape from qbasic-gorillas-port.
import { readFileSync } from 'node:fs';

const gateFiles = [
  /^fixtures\//, // committed oracle hashes, small crops and key scripts
  /^oracle\/fixtures\//,
  /^src\/.*__fixtures__\//,
  /^(src|tools|oracle|e2e)\/.*-gate\.test\.ts$/, // tests that compare the port with the oracle fixtures
];

const changed = readFileSync(0, 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean);
const hits = changed.filter((f) => gateFiles.some((re) => re.test(f)));
const labelled = process.env.FIXTURE_CHANGE_LABEL === 'true';

if (hits.length === 0) {
  console.log(`check-fixture-change: ${changed.length} changed files, no parity-gate fixture or gate test among them`);
} else if (labelled) {
  console.log(`check-fixture-change: label fixture-change is set; gate files changed:\n  ${hits.join('\n  ')}`);
} else {
  console.error(
    `check-fixture-change: this PR changes parity-gate files:\n  ${hits.join('\n  ')}\n` +
      'Do not update a fixture or hash to make a gate pass; find the cause. If the original really differs,\n' +
      'change the gate in its own PR and add the label fixture-change to it (docs/agents/parity-gates.md).',
  );
  process.exit(1);
}

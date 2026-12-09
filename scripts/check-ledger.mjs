// Checks that every feedback ledger item mapped to a CR is cited in that CR's ## Checklist.
//
//   node scripts/check-ledger.mjs        (npm run check-ledger)
//
// Exit 0 when all are covered, 1 with one problem per line otherwise. The builder agent runs it
// before it starts and stops when it fails; CI can run it too. See docs/process/how-we-work.md, "Feedback ledger".
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { checkLedgers } from './lib/ledger.mjs';

const dir = 'docs/changes/feedback';
const ledgers = existsSync(dir)
  ? readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => ({ name: f, text: readFileSync(`${dir}/${f}`, 'utf8') }))
  : [];
const crs = new Map();
for (const f of readdirSync('docs/changes')) {
  const m = f.match(/^(CR-\d{3})-.*\.md$/);
  if (m) crs.set(m[1], readFileSync(`docs/changes/${f}`, 'utf8'));
}
const problems = checkLedgers(ledgers, crs);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log(`ledger ok: ${ledgers.length} ledger(s), every item is in its CR's checklist`);

// Prints, or with --write adds to the CR file (before `## Done when`, unless it already has `## Task bundles`), a suggested `## Task bundles` outline for a CR, grouped by what its text points at. Local, no tokens.
//
//   node scripts/suggest-bundles.mjs CR-057 [--cap 1500] [--write]     (needs .scratch/symbol-index.md: npm run repo-map)
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { declarations, fileSizes } from './lib/dossier.mjs';
import { targetFiles, suggest, render } from './lib/suggest.mjs';

const args = process.argv.slice(2);
const id = args.find((a) => /^CR-\d+/.test(a));
const cap = Number(args[args.indexOf('--cap') + 1]) || 1500;
if (!id) { console.error('usage: suggest-bundles.mjs CR-NNN [--cap 1500]'); process.exit(2); }
if (!existsSync('.scratch/symbol-index.md')) { console.error('no .scratch/symbol-index.md; run npm run repo-map first'); process.exit(1); }
const f = readdirSync('docs/changes').find((n) => n.startsWith(`${id}-`));
if (!f) { console.error(`${id}: CR file not found`); process.exit(1); }
const index = readFileSync('.scratch/symbol-index.md', 'utf8');
const files = targetFiles(readFileSync(`docs/changes/${f}`, 'utf8'), declarations(index), fileSizes(index));
const bundles = suggest(files, cap);
if (!bundles.length) { console.error(`${id}: ${files.length} existing files, ${files.reduce((n, x) => n + x.lines, 0)} lines: small enough for one session, no task bundles suggested.`); process.exit(0); }
const text = render(id, bundles);
if (args.includes('--write')) {
  const path = `docs/changes/${f}`;
  const cr = readFileSync(path, 'utf8');
  if (/^## Task bundles\b/m.test(cr)) { console.error(`${id} already has ## Task bundles; not changed`); process.exit(1); }
  writeFileSync(path, /^## Done when/m.test(cr) ? cr.replace(/^## Done when/m, `${text}\n\n## Done when`) : `${cr.trimEnd()}\n\n${text}\n`);
  console.error(`${id}: ## Task bundles written to ${path}`);
} else console.log(text);
console.error(`${id}: ${files.length} existing files, ${files.reduce((n, x) => n + x.lines, 0)} lines, suggested ${bundles.length} bundle(s) of about ${cap} lines each.`);

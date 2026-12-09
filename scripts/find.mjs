// Answers several lookups in one call, so a session does not spend a turn per name.
//
//   node scripts/find.mjs nameA nameB path/to/file.ts ...   (needs .scratch/symbol-index.md)
//
// For each name: where it is declared (file, line range, signature), the files that import its module,
// and its test files. For a path: the declarations in that file.
import { readFileSync, existsSync } from 'node:fs';
import { declarations, findName, findPath, importers } from './lib/dossier.mjs';

const args = process.argv.slice(2);
if (!args.length) { console.error('usage: find.mjs name-or-path [...]'); process.exit(2); }
if (!existsSync('.scratch/symbol-index.md')) { console.error('no .scratch/symbol-index.md; run npm run repo-map'); process.exit(1); }
const decls = declarations(readFileSync('.scratch/symbol-index.md', 'utf8'));
const paths = [...new Set(decls.map((d) => d.path))];
const text = new Map();
const src = (p) => { if (!text.has(p)) { try { text.set(p, readFileSync(p, 'utf8')); } catch { text.set(p, ''); } } return text.get(p); };
for (const a of args) {
  console.log(`== ${a}`);
  if (/[/.]/.test(a)) {
    const hit = findPath(paths, a);
    if (!hit.length) console.log('  not in the symbol index');
    for (const h of hit) { console.log(`  ${h}`); for (const d of decls.filter((x) => x.path === h)) console.log(`    ${d.first}-${d.last}  ${d.text}`); }
    continue;
  }
  const hits = findName(decls, a);
  if (!hits.length) { console.log('  not declared in src/ or app/'); continue; }
  for (const d of hits.slice(0, 3)) console.log(`  ${d.path} ${d.first}-${d.last}  ${d.text}`);
  const base = hits[0].path.replace(/^.*\//, '').replace(/\.\w+$/, '');
  const who = importers(Object.fromEntries(paths.map((p) => [p, src(p)])), base).filter((p) => p !== hits[0].path);
  const tests = who.filter((p) => /test/.test(p));
  const users = who.filter((p) => !/test/.test(p));
  if (users.length) console.log(`  imported by: ${users.slice(0, 15).join(', ')}${users.length > 15 ? ` +${users.length - 15}` : ''}`);
  if (tests.length) console.log(`  tests: ${tests.slice(0, 8).join(', ')}`);
}

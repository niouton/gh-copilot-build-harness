// Writes .scratch/symbol-index.md: every top-level declaration of src/ and app/ with its line range and
// signature, so a planner can pick exact line ranges without opening files. Local, no tokens.
//
//   node scripts/symbol-index.mjs            (npm run repo-map)
//
// Skips tests (listed by path and size at the end), src/i18n and generated files.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { symbolsOf, renderIndex } from './lib/symbols.mjs';

const roots = ['src', 'app'];
const skip = /(^|\/)(i18n|node_modules)(\/|$)|\.generated\.|\.d\.ts$/;
const files = [];
const tests = [];
const walk = (dir) => {
  let entries = [];
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join(dir, e.name);
    if (skip.test(p)) continue;
    if (e.isDirectory()) { walk(p); continue; }
    if (!/\.(ts|tsx)$/.test(e.name)) continue;
    const source = readFileSync(p, 'utf8');
    const n = source.split('\n').length;
    if (/\.test\.|__tests__/.test(p)) { tests.push(`${p} (${n} lines)`); continue; }
    files.push({ path: p, lines: n, symbols: symbolsOf(p, source) });
  }
};
roots.forEach(walk);
let text = renderIndex(files);
text += `\n## Tests (${tests.length} files; read one only to copy its setup)\n${tests.join('\n')}\n`;
mkdirSync('.scratch', { recursive: true });
writeFileSync('.scratch/symbol-index.md', text);
const symbols = files.reduce((n, f) => n + f.symbols.length, 0);
console.log(`Symbol index: ${files.length} files, ${symbols} declarations, ${Math.round(text.length / 3.6 / 1000)}k tokens (estimate) in .scratch/symbol-index.md`);

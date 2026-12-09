// The dependencies between the open CRs, from the CR files, and where they look incomplete. Local, no tokens.
//
//   node scripts/cr-graph.mjs            a Mermaid graph of the open CRs, then warnings
//
// Edges: "Builds on" (solid), and CRs that name the same files (dotted; the picker never lets a CR jump over
// one it shares files with). Warnings: a CR that names another CR in its text but does not list it under
// "Builds on", and a CR that lists none at all.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { openIds, buildsOn } from './lib/pick.mjs';
import { declarations, fileSizes } from './lib/dossier.mjs';
import { targetFiles } from './lib/suggest.mjs';

const backlog = readFileSync('docs/build/backlog.md', 'utf8');
const open = [...openIds(backlog)].sort();
const crText = (id) => { const f = readdirSync('docs/changes').find((n) => n.startsWith(`${id}-`)); return f ? readFileSync(`docs/changes/${f}`, 'utf8') : ''; };
let decls = [], sizes = {};
if (existsSync('.scratch/symbol-index.md')) { const idx = readFileSync('.scratch/symbol-index.md', 'utf8'); decls = declarations(idx); sizes = fileSizes(idx); }
const lines = ['graph TD'];
const warnings = [];
const files = Object.fromEntries(open.map((id) => [id, new Set(decls.length ? targetFiles(crText(id), decls, sizes).map((f) => f.path) : [])]));
for (const id of open) {
  const text = crText(id);
  const deps = buildsOn(text);
  lines.push(`  ${id.replace('-', '')}["${id}"]`);
  for (const d of deps) if (open.includes(d)) lines.push(`  ${d.replace('-', '')} --> ${id.replace('-', '')}`);
  const named = [...new Set(text.match(/CR-\d+/g) || [])].filter((x) => x !== id && !deps.includes(x));
  const openNamed = named.filter((x) => open.includes(x));
  if (!/\*\*Builds on:\*\*/.test(text)) warnings.push(`${id}: no "Builds on" line (write "none" if it builds on nothing)`);
  if (openNamed.length) warnings.push(`${id}: names ${openNamed.join(', ')} but does not list them under "Builds on" (a dependency, or just a mention?)`);
}
for (let i = 0; i < open.length; i++) for (let j = i + 1; j < open.length; j++) {
  const shared = [...files[open[i]]].filter((f) => files[open[j]].has(f));
  if (shared.length) lines.push(`  ${open[i].replace('-', '')} -.- ${open[j].replace('-', '')}`);
}
console.log(lines.join('\n'));
if (warnings.length) console.error(`\nWarnings:\n${warnings.map((w) => `- ${w}`).join('\n')}`);
else console.error('\nNo warnings.');

// Picks the next session's CRs from the backlog (see scripts/lib/pick.mjs for the rules), so a session works
// through one area of code it has already read.
//
//   node scripts/next-batch.mjs <batch>            prints the CR ids, one per line, or nothing
//   node scripts/next-batch.mjs <batch> --plan     prints one line saying why: groups, task bundles, skip-ahead
//
// Rules, with B = the batch size:
// - Take the whole backlog group (`### Bundle:`) the first open CR is in, if it has up to B + B/2 open items.
//   A bigger group is taken B items at a time. While the items taken fit within B, add the next group too.
// - A CR with open task bundles runs on its own. When one comes after smaller CRs, those run first, and the
//   session is filled with later small CRs (this group and the next) that build on nothing unbuilt and share
//   no files with the CRs they jump over.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { parseGroups, basePick, pickSession, buildsOn, openIds } from './lib/pick.mjs';
import { parseBundles } from './lib/bundles.mjs';
import { declarations, fileSizes } from './lib/dossier.mjs';
import { targetFiles } from './lib/suggest.mjs';

const B = Math.max(1, parseInt(process.argv[2] || '4', 10));
let text = '';
try { text = readFileSync('docs/build/backlog.md', 'utf8'); } catch { process.exit(0); }
const groups = parseGroups(text);
const { take, names } = basePick(groups, B);
if (!take.length) process.exit(0);

const crText = (id) => { try { const f = readdirSync('docs/changes').find((n) => n.startsWith(`${id}-`)); return f ? readFileSync(`docs/changes/${f}`, 'utf8') : ''; } catch { return ''; } };
const open = openIds(text);
let decls = [], sizes = {};
if (existsSync('.scratch/symbol-index.md')) { const idx = readFileSync('.scratch/symbol-index.md', 'utf8'); decls = declarations(idx); sizes = fileSizes(idx); }
const fileCache = new Map();
const files = (id) => { if (!fileCache.has(id)) fileCache.set(id, new Set(decls.length ? targetFiles(crText(id), decls, sizes).map((f) => f.path) : [])); return fileCache.get(id); };
const hasBundles = (id) => { const b = parseBundles(crText(id)); return !!b && b.some((x) => !x.done); };
const ahead = groups.slice(0, 2).flatMap((g) => g.open);
const session = pickSession(take, B, { hasBundles, buildsOn: (id) => buildsOn(crText(id)), isOpen: (id) => open.has(id), files, ahead });

if (process.argv.includes('--plan')) {
  const parts = [`Session: ${session.ids.join(' + ')} (${names.join(' + ')})`];
  if (session.reason) parts.push(session.reason);
  if (session.skipped.length) parts.push(`not brought forward: ${session.skipped.join('; ')}`);
  console.log(parts.join(' | '));
} else console.log(session.ids.join('\n'));

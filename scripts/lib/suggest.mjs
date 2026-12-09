// Suggests how to split a CR into bundles: the files its text points at, grouped by layer (logic and data,
// then shared components, then screens by folder) and cut so that each bundle touches about `cap` lines of
// existing code. Files that sit in the same folder stay together. Pure functions; no model.
import { mentions, findName, findScreen, findPath } from './dossier.mjs';

const layerOf = (p) => (/^src\/(domain|data|db|features|i18n|theme|assets)\b/.test(p) ? 0 : /^src\/components\b/.test(p) ? 1 : /^src\/(screens|app)\b/.test(p) ? 2 : 3);
const LAYERS = ['Logic and data', 'Shared components', 'Screens', 'Other files'];
const folderOf = (p) => p.replace(/\/[^/]*$/, '');

/** The existing, non-test files a CR text points at, with line counts. */
export function targetFiles(crText, decls, sizes) {
  const m = mentions(crText);
  const paths = Object.keys(sizes);
  const files = new Set();
  for (const code of m.screens) for (const d of findScreen(decls, code)) files.add(d.path);
  for (const name of m.names) for (const d of findName(decls, name).slice(0, 1)) files.add(d.path);
  for (const p of m.paths) for (const h of findPath(paths, p).slice(0, 1)) files.add(h);
  return [...files].filter((f) => !/test|__tests__/.test(f)).map((f) => ({ path: f, lines: sizes[f] || 0, layer: layerOf(f) }));
}

/** Bundles: [{ title, files: [{path, lines}], lines }], in dependency order. Folders stay together unless one alone exceeds the cap. */
export function suggest(files, cap = 1500, minTotal = 3500) {
  const out = [];
  if (files.reduce((n, f) => n + f.lines, 0) <= minTotal) return [];
  for (let layer = 0; layer < LAYERS.length; layer++) {
    const inLayer = files.filter((f) => f.layer === layer).sort((a, b) => a.path.localeCompare(b.path));
    const folders = new Map();
    for (const f of inLayer) folders.set(folderOf(f.path), [...(folders.get(folderOf(f.path)) || []), f]);
    let cur = null;
    const start = () => { cur = { title: LAYERS[layer], files: [], lines: 0, folders: new Set() }; out.push(cur); };
    for (const [folder, fs] of folders) {
      const size = fs.reduce((n, f) => n + f.lines, 0);
      if (!cur || (cur.lines + size > cap && cur.files.length)) start();
      for (const f of fs) {
        if (cur.lines + f.lines > cap && cur.files.length && size > cap) start();
        cur.files.push({ path: f.path, lines: f.lines });
        cur.lines += f.lines;
        cur.folders.add(folder);
      }
    }
  }
  const count = {};
  for (const b of out) count[b.title] = (count[b.title] || 0) + 1;
  for (const b of out) {
    if (b.title === LAYERS[2]) b.title = `Screens: ${[...b.folders].map((f) => f.replace(/^src\/screens\//, '').replace(/^src\/app\//, 'app/')).join(' and ')}`;
    delete b.folders;
  }
  return out;
}

/** The suggestion as a `## Task bundles` section for the CR file, with Do, Where and Check filled in. */
export function render(crId, bundles) {
  const lines = ['## Task bundles', '', `<!-- Written by scripts/suggest-bundles.mjs from the files ${crId} names: layers in dependency order, a folder kept in one bundle. -->`, ''];
  bundles.forEach((b, i) => {
    const names = b.files.map((f) => f.path.replace(/^.*\//, '').replace(/\.\w+$/, ''));
    lines.push(`- [ ] **Task bundle ${i + 1}: ${b.title}**`);
    lines.push(`  - Do: change ${names.length > 6 ? `${names.slice(0, 6).join(', ')} and ${names.length - 6} more` : names.join(', ')} as ${crId} describes (its Requirements, Screens and design, and Tech approach), with their tests.`);
    lines.push(`  - Where: ${b.files.map((f) => `\`${f.path}\``).join(', ')} (${b.lines} lines of existing code)`);
    const dirs = [...new Set(b.files.map((f) => folderOf(f.path)))];
    lines.push(`  - Check: \`npx jest ${dirs.slice(0, 3).join(' ')}\``);
  });
  return lines.join('\n');
}

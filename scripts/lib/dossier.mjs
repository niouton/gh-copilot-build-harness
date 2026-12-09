// A planning dossier: from a CR's text, the code, stories and prototype it points at, found without a
// model. The planner reads this once instead of discovering the same things over dozens of turns.
// Pure functions; scripts/plan-dossier.mjs does the I/O. See docs/process/build-workflow.md.
import { indexSections } from './symbols.mjs';

/** Paths, names, screen codes and story IDs a CR text mentions. */
export function mentions(text) {
  const paths = new Set(), names = new Set(), screens = new Set(), stories = new Set();
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    const t = m[1].trim().replace(/[#:].*$/, '').replace(/[.,;)]+$/, '');
    if (/^[\w./-]+\.(ts|tsx|js|mjs|json|yaml|md)$/.test(t)) paths.add(t);
    else if (/^[A-Za-z_][\w]*(\.[A-Za-z_]\w*)?$/.test(t) && t.length > 2) names.add(t.split('.')[0]);
  }
  for (const m of text.matchAll(/\b([PCATS]\d{1,2})\b/g)) screens.add(m[1]);
  for (const m of text.matchAll(/\b([PCATS])(\d{1,2}) to (?:\1)?(\d{1,2})\b/g)) {
    for (let n = Number(m[2]); n <= Number(m[3]) && n < 40; n++) screens.add(`${m[1]}${n}`);
  }
  for (const m of text.matchAll(/\bUS-\d+\.\d+\b/g)) stories.add(m[0]);
  return { paths: [...paths], names: [...names], screens: [...screens], stories: [...stories] };
}

/** The symbol index as [{ path, first, last, text }]. */
export function declarations(indexText) {
  const out = [];
  for (const [path, body] of Object.entries(indexSections(indexText))) {
    for (const line of body.split('\n')) {
      const m = line.match(/^(\d+)-(\d+)\s+(.*)$/);
      if (m) out.push({ path, first: Number(m[1]), last: Number(m[2]), text: m[3] });
    }
  }
  return out;
}

const declares = (text, name) => new RegExp(`\\b(function|class|const|let|var|type|interface|enum)\\s+${name}\\b`).test(text);

/** Declarations of `name` (an identifier), in non-test files first. */
export function findName(decls, name) {
  return decls.filter((d) => declares(d.text, name)).sort((a, b) => Number(/test/.test(a.path)) - Number(/test/.test(b.path)));
}

/** Declarations in files whose name starts with a screen code (P4 gives P4Rewards.tsx). */
export function findScreen(decls, code) {
  return decls.filter((d) => new RegExp(`/${code}[A-Z]\\w*\\.tsx?$`).test(d.path) && !/test/.test(d.path));
}

/** Index paths ending in the given (possibly partial) path. */
export function findPath(paths, p) {
  return paths.filter((x) => x === p || x.endsWith(`/${p}`));
}

/** A story's section from a user-stories file text, or ''. */
export function storySection(text, id) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => new RegExp(`^#{2,4} ${id.replace('.', '\\.')}\\b`).test(l));
  if (i < 0) return '';
  let j = i + 1;
  while (j < lines.length && !/^#{2,4} US-\d/.test(lines[j]) && !/^## /.test(lines[j])) j++;
  return lines.slice(i, j).join('\n').trim();
}

/** A prototype screen: the top-level block that starts with `const|function <code>...`. */
export function prototypeBlock(source, code, maxLines = 80) {
  const lines = source.split('\n');
  const i = lines.findIndex((l) => new RegExp(`^(const|function)\\s+${code}\\w*\\b`).test(l));
  if (i < 0) return null;
  let j = i + 1;
  while (j < lines.length && j - i < maxLines && !/^(const|function|\/\*)\s?/.test(lines[j])) j++;
  return { first: i + 1, last: j, text: lines.slice(i, j).join('\n') };
}

/** Files (from `sources`: path to text) that import a module whose last path part is `base`. */
export function importers(sources, base) {
  const re = new RegExp(`from\\s+['"][^'"]*/${base}['"]`);
  return Object.keys(sources).filter((p) => re.test(sources[p]));
}

function numbered(source, first, last, cap) {
  const lines = source.split('\n');
  const b = Math.min(last, first + cap - 1, lines.length);
  const w = String(b).length;
  const body = lines.slice(first - 1, b).map((l, i) => `${String(first + i).padStart(w)}  ${l}`).join('\n');
  return body + (b < last ? `\n… (${last - b} more lines, ${last}-line declaration)` : '');
}

/**
 * The dossier text. `sources(path)` returns a file's text or null; `files` is the list of src and app
 * paths (for importers and companions); `stories(id)` and `prototype(code)` return text or null.
 */
export function buildDossier({ crText, crId, decls, files, sources, stories, prototype, now, maxBytes = 40000 }) {
  const m = mentions(crText);
  const paths = [...new Set(decls.map((d) => d.path))];
  const out = [`# Planning dossier for ${crId}`, '', `Built ${now} from the symbol index and the files on disk, by script. Line numbers are exact now. Read this once; then read only what it lacks. Names it could not resolve are listed at the end.`, ''];
  const unresolved = [];
  const seen = new Set();
  const section = (title, d) => {
    const key = `${d.path}:${d.first}`;
    if (seen.has(key)) return;
    seen.add(key);
    const src = sources(d.path);
    out.push(`### ${title}: \`${d.path}\` lines ${d.first}-${d.last}`, '', `\`${d.text}\``, '');
    if (src) out.push('```', numbered(src, d.first, d.last, 60), '```', '');
  };
  out.push('## Screens', '');
  for (const code of m.screens) {
    const hits = findScreen(decls, code);
    if (!hits.length) { unresolved.push(`screen ${code} (no component file starts with ${code})`); }
    for (const d of hits) section(`Screen ${code}`, d);
    const proto = prototype(code);
    if (proto) out.push(`#### Prototype ${code}: \`${proto.file}\` lines ${proto.first}-${proto.last}`, '', '```js', proto.text, '```', '');
  }
  out.push('## Names and files the CR mentions', '');
  for (const name of m.names) {
    const hits = findName(decls, name);
    if (!hits.length) { unresolved.push(`\`${name}\``); continue; }
    for (const d of hits.slice(0, 2)) section(name, d);
    const base = hits[0].path.replace(/^.*\//, '').replace(/\.\w+$/, '');
    const src = Object.fromEntries(files.map((f) => [f, sources(f) || '']));
    const who = importers(src, base).filter((p) => p !== hits[0].path && !/test/.test(p));
    if (who.length) out.push(`Imported by: ${who.slice(0, 12).map((p) => `\`${p}\``).join(', ')}${who.length > 12 ? `, +${who.length - 12} more` : ''}`, '');
  }
  for (const p of m.paths) {
    const hit = findPath(paths, p);
    if (!hit.length) { if (!/^(e2e|docs)\/|\.yaml$/.test(p)) unresolved.push(`\`${p}\``); continue; }
    for (const h of hit.slice(0, 2)) {
      const decs = decls.filter((d) => d.path === h);
      out.push(`### File \`${h}\``, '', '```', decs.map((d) => `${d.first}-${d.last}  ${d.text}`).join('\n'), '```', '');
    }
  }
  const tests = paths.filter((p) => /test/.test(p) && [...m.names, ...m.screens].some((n) => p.includes(n)));
  if (tests.length) out.push('## Companion tests', '', ...tests.map((t) => `- \`${t}\``), '');
  const st = m.stories.map((id) => stories(id)).filter(Boolean);
  if (st.length) out.push('## Stories the CR names', '', ...st.flatMap((s) => [s, '']));
  if (unresolved.length) out.push('## Not resolved (search for these)', '', ...unresolved.map((u) => `- ${u}`), '');
  let text = out.join('\n');
  if (text.length > maxBytes) text = `${text.slice(0, maxBytes)}\n\n… dossier cut at ${Math.round(maxBytes / 1000)} KB; the rest is in the symbol index.\n`;
  return text;
}

/** { path: line count } from the `## path (N lines)` headings of a rendered symbol index. */
export function fileSizes(indexText) {
  const out = {};
  for (const m of indexText.matchAll(/^## (\S+) \((\d+) lines\)$/gm)) out[m[1]] = Number(m[2]);
  return out;
}

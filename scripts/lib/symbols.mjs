// A symbol index of the TypeScript source: for every file, each top-level declaration with its exact line
// range and its signature (no bodies). Parse only, no type check. The planner reads this instead of
// opening files to find line numbers; scripts/check-blueprint.mjs checks ranges against the real files.
import ts from 'typescript';

const MAX_SIGNATURE = 220;

const squash = (s) => s.replace(/\s+/g, ' ').trim();
const cut = (s) => (s.length > MAX_SIGNATURE ? `${s.slice(0, MAX_SIGNATURE - 1)}…` : s);

/**
 * Top-level declarations of a source text: [{ first, last, text, exported }], lines 1-based.
 * `text` is the signature: a function's header without its body, a variable's first line, a type's header.
 */
export function symbolsOf(fileName, source) {
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, fileName.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out = [];
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st) || ts.isExportDeclaration(st) || ts.isEmptyStatement(st)) continue;
    const exported = !!(ts.getCombinedModifierFlags(st) & ts.ModifierFlags.Export) || ts.isExportAssignment(st);
    const first = sf.getLineAndCharacterOfPosition(st.getStart(sf)).line + 1;
    const last = sf.getLineAndCharacterOfPosition(st.getEnd()).line + 1;
    let text = '';
    if (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) {
      const body = st.body ?? null;
      const head = ts.isClassDeclaration(st)
        ? source.slice(st.getStart(sf), (st.members.length ? st.members[0].getStart(sf) : st.getEnd())).replace(/\{\s*$/, '')
        : source.slice(st.getStart(sf), body ? body.getStart(sf) : st.getEnd());
      text = squash(head);
    } else if (ts.isVariableStatement(st)) {
      const decl = st.declarationList.declarations[0];
      const init = decl && decl.initializer;
      const arrowBody = init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) ? init.body : null;
      text = squash(source.slice(st.getStart(sf), arrowBody && ts.isBlock(arrowBody) ? arrowBody.getStart(sf) : st.getEnd()).split('\n').slice(0, 3).join(' '));
      if (arrowBody && ts.isBlock(arrowBody)) text = text.replace(/\{\s*$/, '').trim();
    } else if (ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st) || ts.isEnumDeclaration(st)) {
      text = squash(source.slice(st.getStart(sf), st.getEnd()).split('\n').slice(0, 2).join(' '));
    } else if (ts.isExportAssignment(st)) {
      text = squash(source.slice(st.getStart(sf), st.getEnd()).split('\n')[0]);
    } else {
      continue; // expression statements, bare blocks and the like
    }
    out.push({ first, last, text: cut(text), exported });
  }
  return out;
}

/** The index as markdown: one `## path (N lines)` section per file, one line per declaration. */
export function renderIndex(files) {
  const lines = ['# Symbol index', '', 'Each line: first-last line, then the declaration without its body. Parse-only, so exact for the code on disk when it was built.', ''];
  for (const f of files) {
    lines.push(`## ${f.path} (${f.lines} lines)`);
    for (const s of f.symbols) lines.push(`${s.first}-${s.last}  ${s.text}`);
    if (!f.symbols.length) lines.push('(no top-level declarations)');
    lines.push('');
  }
  return lines.join('\n');
}

/** The sections of a rendered index by path: { 'src/a.ts': '26-38  export function ...\n...' }. */
export function indexSections(text) {
  const sections = {};
  for (const m of text.matchAll(/^## (\S+) \(\d+ lines\)\n([\s\S]*?)(?=\n## |(?![\s\S]))/gm)) sections[m[1]] = m[2].trim();
  return sections;
}

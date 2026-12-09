// Task bundles: an optional `## Task bundles` outline in a CR file that splits a big CR into sessions. Each task bundle is a
// few tasks that belong together; the runner starts one session per open bundle, in order. No line numbers or
// signatures, so the outline does not go stale as other CRs land. See docs/process/how-we-work.md.
//
//   ## Task bundles
//
//   - [ ] **Task bundle 1: Setup progress and the data layer**
//     - Do: what is true when the bundle is done, in a few lines.
//     - Where: `setupProgress`, `src/data/setupWriter.ts` (names or files the CR already gives)
//     - Check: `npx jest src/features/setup`

const BUNDLE_RE = /^- \[( |x)\] \*\*Task bundle (\d+): (.+?)\*\*\s*$/;

/** The bundles of a CR file's text, in order: [{ n, title, done, body }], or null when it has none. */
export function parseBundles(text) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^## Task bundles\b/.test(l));
  if (start < 0) return null;
  const bundles = [];
  let cur = null;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^## /.test(lines[i])) break;
    const m = lines[i].match(BUNDLE_RE);
    if (m) { cur = { n: Number(m[2]), title: m[3], done: m[1] === 'x', body: [] }; bundles.push(cur); continue; }
    if (cur && lines[i].trim()) cur.body.push(lines[i].replace(/^ {2}/, ''));
  }
  for (const b of bundles) b.body = b.body.join('\n');
  return bundles.length ? bundles : null;
}

/** The next unticked bundle, with its position, or null. */
export function nextBundle(bundles) {
  if (!bundles) return null;
  const i = bundles.findIndex((b) => !b.done);
  return i < 0 ? null : { bundle: bundles[i], index: i, total: bundles.length, last: bundles.slice(i + 1).every((b) => b.done) };
}

/** The instruction appended to a session's prompt for one bundle. */
export function bundlePrompt(crId, next) {
  const { bundle, index, total, last } = next;
  const head = `This session builds Task bundle ${bundle.n} of ${total} of ${crId}, and only that bundle. The CR file has a \`## Task bundles\` outline; this is the bundle:\n\n- **Task bundle ${bundle.n}: ${bundle.title}**\n${bundle.body.split('\n').map((l) => `  ${l}`).join('\n')}\n`;
  const earlier = index === 0
    ? 'This is the first bundle.'
    : `${index === 1 ? 'Task bundle 1 is' : `Task bundles 1 to ${index} are`} done and ticked in the CR file. Their work is uncommitted in the working tree: check \`git status\` and \`git diff --stat\` once, read \`.scratch/handoff.md\` (what the earlier bundles built and what this one must use), and never revert or redo it. If you get stuck, revert only this bundle's own changes.`;
  const finish = last
    ? 'This is the LAST bundle. When it is done, run the whole definition of done from CLAUDE.md for the whole CR (typecheck, lint, the full `npm test`, the Maestro flow written, the progress entry, the backlog box), then commit once for the whole CR and push, as the usual rules say.'
    : `When the bundle is done: run the checks for the files you touched (not the full test suite), tick this bundle's box in the CR file (\`- [ ]\` to \`- [x]\`) with Edit, write 3 to 6 lines in \`.scratch/handoff.md\` (${index === 0 ? 'start the file fresh' : 'append'}; what you built, and the names and files the next bundle must use), then STOP. Do not commit, do not start the next bundle, and do not tick the CR in the backlog: this rule overrides "commit when the item is done" for this session.`;
  return `${head}\n${earlier}\n${finish}`;
}

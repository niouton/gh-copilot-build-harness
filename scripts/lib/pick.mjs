// Which CRs a build session takes, in one place: the backlog groups (`### Bundle:` headings), the size limit
// of a session, a CR with task bundles running on its own, and small CRs from further down the backlog
// brought forward when they depend on nothing unbuilt and share no files with what they jump over.
// Pure functions; scripts/next-batch.mjs does the I/O. See docs/process/build-workflow.md.

/** The open `[ ]` CRs of each `### Bundle:` group in the Changes section: [{ name, open: [ids] }]. */
export function parseGroups(backlogText) {
  const groups = [];
  let inChanges = false, current = null;
  for (const line of backlogText.split('\n')) {
    if (/^## /.test(line)) { inChanges = /^## Changes\b/.test(line); current = null; continue; }
    if (!inChanges) continue;
    const h = line.match(/^### Bundle: (.+)/);
    if (h) { current = { name: h[1].trim(), open: [] }; groups.push(current); continue; }
    const m = current && line.match(/^- \[ \] (CR-\d+)/);
    if (m) current.open.push(m[1]);
  }
  return groups.filter((g) => g.open.length);
}

/** The CRs a group-based pick takes, before task bundles and skip-ahead: [{ take, names }]. */
export function basePick(groups, B) {
  if (!groups.length) return { take: [], names: [] };
  const max = B + Math.floor(B / 2);
  let take = groups[0].open.length <= max ? [...groups[0].open] : groups[0].open.slice(0, B);
  const names = [groups[0].name];
  for (let i = 1; take.length < B && i < groups.length && take.length + groups[i].open.length <= B && groups[0].open.length <= max; i++) {
    take = take.concat(groups[i].open);
    names.push(groups[i].name);
  }
  return { take, names };
}

/** The CR ids named after "**Builds on:**", with "CR-048 to CR-054" expanded. */
export function buildsOn(crText) {
  const m = crText.match(/\*\*Builds on:\*\*\s*([^\n]*?)(?:\s{2,}\*\*|$)/m);
  if (!m) return [];
  const ids = new Set(m[1].match(/CR-\d+/g) || []);
  for (const r of m[1].matchAll(/CR-(\d+) to (?:CR-)?(\d+)/g)) {
    for (let n = Number(r[1]); n <= Number(r[2]) && n - Number(r[1]) < 100; n++) ids.add(`CR-${String(n).padStart(r[1].length, '0')}`);
  }
  return [...ids];
}

/** CR ids that are open (`[ ]`) or parked (`[!]`) in a backlog text. Ids not listed count as built. */
export function openIds(backlogText) {
  const open = new Set();
  for (const m of backlogText.matchAll(/^- \[( |!)\] (CR-\d+)\b/gm)) open.add(m[2]);
  return open;
}

/**
 * The session: { ids, reason, skipped }. `ctx`: { hasBundles(id), buildsOn(id), isOpen(id), files(id): Set,
 * ahead: [ids of the open CRs after `take`, in backlog order] }.
 */
export function pickSession(take, B, ctx) {
  if (!take.length) return { ids: [], reason: '', skipped: [] };
  const at = take.findIndex((id) => ctx.hasBundles(id));
  if (at < 0) return { ids: take, reason: '', skipped: [] };
  if (at === 0) return { ids: [take[0]], reason: `${take[0]} has task bundles, so it runs on its own, one session per task bundle`, skipped: [] };
  const ids = take.slice(0, at);
  const jumped = [take[at]];
  const skipped = [];
  const pool = [...take.slice(at + 1), ...ctx.ahead.filter((id) => !take.includes(id))];
  for (const id of pool) {
    if (ids.length >= B) break;
    if (ctx.hasBundles(id)) { jumped.push(id); skipped.push(`${id} has task bundles`); continue; }
    const unbuilt = ctx.buildsOn(id).filter((d) => ctx.isOpen(d) && !ids.includes(d));
    if (unbuilt.length) { jumped.push(id); skipped.push(`${id} builds on ${unbuilt.join(', ')}`); continue; }
    const mine = ctx.files(id);
    const clash = jumped.find((j) => [...ctx.files(j)].some((f) => mine.has(f)));
    if (clash) { jumped.push(id); skipped.push(`${id} shares files with ${clash}`); continue; }
    ids.push(id);
  }
  const added = ids.slice(at);
  return {
    ids,
    reason: `${take[at]} has task bundles and runs next on its own; ${added.length ? `brought forward: ${added.join(', ')}` : 'nothing could be brought forward'}`,
    skipped,
  };
}

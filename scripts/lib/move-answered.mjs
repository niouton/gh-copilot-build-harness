// Splits docs/build/questions.md: open questions stay, answered ones move to their CR's questions file
// (docs/changes/questions/CR-NNN-questions.md) or, when they name no CR, to docs/build/questions-archive.md. Pure text work.
const BULLET = /^- \[[ xX!]\] /;

export function splitBlocks(text) {
  const L = text.split('\n');
  const starts = L.map((l, i) => (BULLET.test(l) ? i : -1)).filter((i) => i >= 0);
  let section = null;
  const sectionAt = L.map((l) => (l.startsWith('## ') ? (section = l) : section));
  const blocks = starts.map((s, k) => {
    let e = k + 1 < starts.length ? starts[k + 1] : L.length;
    for (let j = s + 1; j < e; j++) if (L[j].startsWith('#')) { e = j; break; }
    while (e > s + 1 && L[e - 1].trim() === '') e--;
    return { start: s, end: e, text: L.slice(s, e).join('\n'), section: sectionAt[s] };
  });
  return { lines: L, blocks };
}

export const crOf = (text) => {
  const first = /^- \[.\] [^(]*\(([^)]*)\)/.exec(text.split('\n')[0]);
  return (first && /CR-\d+/.exec(first[1])?.[0]) || /CR-\d+/.exec(text)?.[0] || null;
};

// crs: Set of CR ids that have a CR file. Returns what to keep and where each answered block goes.
export function moveAnswered(text, crs) {
  const { lines, blocks } = splitBlocks(text);
  const keep = [], byCr = new Map(), archive = [];
  for (const b of blocks) {
    if (/^- \[ \]/.test(b.text)) { keep.push(b.text); continue; }
    const cr = crOf(b.text);
    if (cr && crs.has(cr)) byCr.set(cr, [...(byCr.get(cr) ?? []), b.text]);
    else archive.push({ section: b.section, text: b.text });
  }
  const head = [];
  for (const l of lines) { head.push(l); if (l.startsWith('## Needs Guilly')) break; }
  return { kept: `${head.join('\n')}\n\n${keep.join('\n')}\n`, byCr, archive };
}

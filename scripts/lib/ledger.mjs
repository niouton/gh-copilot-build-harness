// The feedback ledger check (docs/process/how-we-work.md, "Feedback ledger"). Pure: no file access.
//
// A ledger (docs/changes/feedback/*.md) is a Markdown table, one row per item the owner raised:
//   | H-01 | "the owner's words" | what was settled | CR-059 |
// The first cell is the item id (letters, a dash, digits); the last cell names the CR(s) that carry it,
// or "none" / "—" / "-" for an item that needs no change. Every item mapped to a CR must appear, as
// **H-01**, in a numbered line of that CR's `## Checklist`.

const ID = /^[A-Z]{1,4}-\d{1,3}$/;

/** The ledger's items: [{ id, crs: ['CR-059', …] }] */
export function parseLedger(text) {
  const items = [];
  for (const line of text.split('\n')) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 2 || !ID.test(cells[0])) continue;
    const crs = [...cells[cells.length - 1].matchAll(/CR-\d{3}/g)].map((m) => m[0]);
    items.push({ id: cells[0], crs });
  }
  return items;
}

/** The text of a CR's `## Checklist` section, or null when it has none */
export function checklistSection(crText) {
  const m = crText.match(/^## Checklist[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m);
  return m ? m[1] : null;
}

/** The ledger ids cited in a checklist's numbered lines */
export function checklistIds(section) {
  const ids = new Set();
  for (const line of section.split('\n')) {
    if (!/^\d+\.\s/.test(line)) continue;
    for (const m of line.matchAll(/\*\*([A-Z]{1,4}-\d{1,3})(?:[,\s]+([A-Z]{1,4}-\d{1,3}))*\*\*/g)) {
      for (const id of m[0].replace(/\*/g, '').split(/[,\s]+/)) if (ID.test(id)) ids.add(id);
    }
  }
  return ids;
}

/**
 * Problems, one string each; empty when every ledger item mapped to a CR is in that CR's checklist.
 * `ledgers`: [{ name, text }]. `crs`: Map of 'CR-059' → the CR file's text (missing when no file).
 */
export function checkLedgers(ledgers, crs) {
  const problems = [];
  for (const { name, text } of ledgers) {
    for (const { id, crs: targets } of parseLedger(text)) {
      for (const cr of targets) {
        const crText = crs.get(cr);
        if (crText === undefined) { problems.push(`${name}: ${id} maps to ${cr}, which has no file in docs/changes/`); continue; }
        const section = checklistSection(crText);
        if (section === null) { problems.push(`${name}: ${id} maps to ${cr}, which has no ## Checklist section`); continue; }
        if (!checklistIds(section).has(id)) problems.push(`${name}: ${id} is not cited (as **${id}**) in a numbered line of ${cr}'s checklist`);
      }
    }
  }
  return problems;
}

# CR-NNN Short title, as it reads in the backlog

**Source:** who asked and when ({{OWNER}}, 14 November 2026), or the question it answers (Q-NNN).
**Stories:** US-x.y, US-x.y  **Screens:** (the screen codes from the UX flows, if any)  **Builds on:** CR-NNN (or none; list every CR whose work this one needs, the build order is picked from it)

## Why

The problem in a few sentences, in the user's terms. What happens today and why it isn't right.

## Checklist

Every line is a requirement. Build each exactly as written. If one can't be built as written, don't build something else in its place: mark this CR `[!]` with a **Decision** in `docs/build/questions.md`. The progress entry repeats this list and says, for each line, where it was done (file and test).

1. **H-01** One visible or measurable thing, with its numbers and the names the code uses. Quote {{OWNER}}'s words for anything about animation, motion or layout. Cite the ledger item (`docs/changes/feedback/`) in bold; `npm run check-ledger` checks that every ledger item is here.
2. **H-02** Never "as in the prototype" or "see CR-NNN" alone: say what it is.
3. **H-03** A look or behaviour copied from a prototype or a sample points at the exact element or file (screen, function, class, or sample input and expected output) and gives the numbers, not a description.

## Requirements

What the app must do after this change, as rules a test can check. The stories in `docs/requirements/user-stories/` already say this (they are updated first, see `docs/process/how-we-work.md`); this section names the stories and sums up what changed in each, with the exact wording of any new text.

- US-x.y: what changed.

## Screens and design

- UX flows: the screens and flows changed in `docs/requirements/ux-flows.md`.
- Prototype or design: the screen or element to look at, if the project has one. <!-- FILL IN for the project's design sources, or delete. -->

## Tech approach (recommended)

How Copilot would build it. The builder may choose differently, and says why in `docs/build/progress.md`.

- Data: tables or columns, and the migration (what happens to existing rows).
- Domain: pure functions in the domain folder (see `AGENTS.md`, "Architecture guardrails") to add or change.
- Data layer and UI: the files to change.
- Risks: what could break, and what to check by hand.

## Task bundles (optional, for a CR too big for one session)

Skip this section for a normal CR: the build session works the whole CR. For a big one, split it into task bundles (groups of tasks that belong together; not to be confused with the `### Bundle:` groups of CRs in the backlog). The builder agent works one task bundle per pull request, in order (`node scripts/next-bundle.mjs CR-NNN` prints the next one), so each session's context stays small. The bundles are an outline: no line numbers and no signatures (those go stale as other CRs land), only what is true when the bundle is done, the names or files the CR already gives, and one check. The builder ticks a bundle's box in the pull request that builds it.

```
## Task bundles

- [ ] **Task bundle 1: Short name**
  - Do: what is true when this bundle is done, in a few lines.
  - Where: `symbolName`, `src/path/file.ts` (names or files the CR already gives)
  - Check: `<test command> <path>`
```

## Done when

- Tests written first for the domain or repository rule (name them).
- Component tests for the changed screens.
- The end-to-end check that covers it (see `AGENTS.md`, "Definition of done"), and screenshots under `docs/screenshots/CR-NNN/` if it has a visible part.
- Anything else {{OWNER}} will check.

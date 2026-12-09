# How we work on {{PROJECT_NAME}}

This repo holds everything: the product docs, any prototype or design, and the code. The repo copy is the master.

## What lives where

| What | Where |
| --- | --- |
| User stories (the current requirements) | `docs/requirements/user-stories/`, one file per epic, index in its `README.md` |
| Screens and flows | `docs/requirements/ux-flows.md` |
| Later releases and ideas (not this release) | `docs/requirements/future/` |
| Change requests | `docs/changes/`, one file per CR, from `_template.md` |
| Feedback ledgers | `docs/changes/feedback/`, one file per round of feedback |
| Work queue | `docs/build/backlog.md` |
| Build log and questions | `docs/build/progress.md`, `docs/build/questions.md` |
| How to review the builder's questions | `docs/process/review-questions.md` |
| Copilot's rules and agents | `AGENTS.md`, `.github/copilot-instructions.md`, `.github/agents/` (builder, change) |
| Change history | `docs/changelog.md` |
<!-- FILL IN: add the project's own sources (data model, design, prototype, sample data). -->

## Where are the current requirements?

In the user stories and the UX flows, and nowhere else. They are the running total: every change updates them first, so they always say what the app should do today. A gap between them and the app is a bug.

A change request is the work order for one change. It explains why, names the stories it changed and says how to build it, but it never holds a rule the stories don't. Each story lists the CRs that changed it ("Changed by").

## Changing something

Changes always go docs first, then design, then code, so the docs never fall behind the app.

1. **Ask.** Describe the change to Copilot with the **change** agent: in VS Code chat, in the Copilot CLI (`copilot --agent change`), or on GitHub by opening an issue from the "Change request" template and assigning it to Copilot. All follow the same steps because they read this file and `AGENTS.md`.
2. **Branch.** Copilot works on a branch from `dev` (`change/<short-name>`, or the `copilot/...` branch the cloud agent makes).
3. **Docs first.** Copilot updates the user stories and the UX flows together, and lists the stories and screens it changed.
4. **Design,** if the look or a flow changes: {{DESIGN_STEP}} <!-- FILL IN or delete: for example "the prototype in design/, rebuilt with npm run design:build; Copilot screenshots it and checks it before showing you". -->
5. **Change request and backlog.** Copilot writes `docs/changes/CR-NNN-short-title.md` from [`_template.md`](../changes/_template.md). It opens with a numbered `## Checklist`: one line per visible or measurable thing, each citing its ledger item and quoting {{OWNER}}'s own words for anything about look, motion or layout. Then Copilot adds one line to the "Changes" section of `docs/build/backlog.md`, adds "Changed by" to each story it changed, and a line to `docs/changelog.md`. CR numbers: fetch `dev` and list `docs/changes/` right before writing, take the next free number, and check again before pushing (parallel threads collide).
6. **Review.** Copilot opens a pull request into `dev`. You read the diff, comment, and merge when happy.
7. **Build.** The next build (the **builder** agent) sees the new CR on `dev` and builds it like any other item, in its own pull request.

Small fixes that don't change any behaviour or look (a bug, a crash) skip steps 3 and 4: they go straight to a backlog item or a fix.

## Feedback ledger

1. **Every feedback message goes into a ledger, word for word.** Copilot saves it as `docs/changes/feedback/<date>-<area>.md`: a table with one row per item (`H-01`, `H-02` and so on), {{OWNER}}'s words, what was settled, and the CR that carries it (or `none`).
2. **Every ledger item is in a CR checklist.** Each CR's `## Checklist` line cites its items as `**H-01**`. `npm run check-ledger` fails when a ledger item mapped to a CR is missing from that CR's checklist, and `scripts/run-build.sh` won't start while it fails.
3. **No silent deferrals.** If a CR leaves something for later, the later CR's checklist says it, in full. Never a code comment ("until CR-054"), never "as in the prototype".
4. **The builder can't downgrade a line.** A checklist line that can't be built exactly as written stops the CR (`[!]`) with a **Decision** in `docs/build/questions.md`; it is never an FYI, and never built differently. The progress entry repeats the checklist and says, for each line, the file and test where it was done.
5. **A check after each build.** Before {{OWNER}} tries the build, Copilot reads the code against each checklist line of the CRs just built, and reads the new **FYI** entries in `docs/build/questions.md` for anything that says something couldn't be done. Anything missing or wrong goes back as a fix item.

## Answering the builder's questions

The build session writes questions to `docs/build/questions.md` and keeps going with its best guess. If an answer changes behaviour or looks, treat it as a change (above). If the guess was fine, just tick the question. To go through them with Copilot, follow `docs/process/review-questions.md`.

## Branches

- `dev`: where the builder commits and where change pull requests merge.
- `main`: what you have approved. Merge `dev` into `main` at milestones.
- `change/*`: one per change, merged into `dev` by pull request.

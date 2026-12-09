# Harness inventory

Every part of the Hello Inchy build harness, checked against `dev` on 5 December 2026, sorted into three buckets:

- **A. Copies as is.** Project-agnostic. `copy-kit.sh` copies it and swaps the names (Hello Inchy, `hello-inchy`, `INCHY_BUILD`).
- **B. Rewrite for the new project.** The idea carries over, the content is Hello Inchy's. The kit has a template with `{{...}}` fill-ins, or the row says what to change.
- **C. Outside the repo.** Lives in claude.ai or on the Mac, so it can't be copied by git. Recreate by hand: see [`outside-the-repo.md`](outside-the-repo.md).

## Rules and process docs

| Piece | Where in Hello Inchy | Bucket | Notes |
| --- | --- | --- | --- |
| Standing rules | `CLAUDE.md` | B | Template: `template/CLAUDE.md`. Keeps the two session kinds, sources of truth table, "never add a library", definition of done, git rules and "When you are stuck". The stack, approved libraries, guardrails and test commands are fill-ins. |
| Expo notes for agents | `AGENTS.md` | B | Expo only. Drop it, or write the same kind of "the framework changed, read the versioned docs" note for Photo Sorting's stack. |
| Docs-first change workflow | `docs/process/how-we-work.md` | B | Template keeps: docs first, CR per change, feedback ledger, no silent deferrals, no FYI downgrades, post-build check, branches. Drops the prototype measuring section (needs an HTML prototype). |
| Reviewing the builder's questions | `docs/process/review-questions.md` | A | Template is the same process, shortened, with the screen-specific parts optional. |
| Build workflow and measured results | `docs/process/build-workflow.md` | A | Copied unchanged as `docs/process/build-workflow-hello-inchy.md`, for reference: modes, planner, task bundles, quota guard, what was measured. |
| Project board | `docs/process/board.md`, `.github/workflows/sync-board.yml` | A (optional) | `copy-kit.sh --board`. Needs a GitHub Project, `PROJECT_OWNER`, `PROJECT_NUMBER` and the `PROJECT_TOKEN` secret (C). |
| Branch clean-up | `.github/workflows/clean-branches.yml` | A (optional) | With `--board`. Must live on `main`. Brisbane time in the cron. |
| Docs map | `docs/README.md` | B | Write one once the docs exist. |
| Changelog | `docs/changelog.md` | B | Start empty: one line per docs or design change. |

## Work queue and records

| Piece | Where | Bucket | Notes |
| --- | --- | --- | --- |
| Backlog | `docs/build/backlog.md` | B | Template keeps the format (milestones, `[ ]`/`[x]`/`[!]`, "Changes" with `### Bundle:` groups). `next-batch.mjs`, `watch-build.mjs` and the board parse it, so keep the line shapes. |
| Progress log | `docs/build/progress.md` | B | Starts with only a "Status (resume here)" block. |
| Questions | `docs/build/questions.md` | B | Keep the "## Needs Guilly" heading word for word: `move-answered`, the board and the watcher look for it. |
| CR template | `docs/changes/_template.md` | B | Template is Hello Inchy's with the prototype and Expo paths made generic. |
| Feedback ledgers | `docs/changes/feedback/` | B | Template `docs/changes/_ledger-template.md` (kept outside `feedback/` so `check-ledger` skips it). |
| User stories, UX flows, data model, future | `docs/requirements/`, `docs/data/` | B | Same layout, new content. Template has only the stories index. |
| Screenshots per item | `docs/screenshots/<item>/` | B | Only if Photo Sorting has a UI. |

## Prompts

| Piece | Where | Bucket | Notes |
| --- | --- | --- | --- |
| Interactive build | `docs/build/prompts/interactive-prompt.md`, `.claude/commands/build.md` | B | The way the last builds ran (CR-066 onwards). Template drops Expo, Maestro and Code Mode specifics. |
| Unattended build | `docs/build/prompts/item-prompt.md` | B | For `scripts/run-build.sh`. Template keeps the headless rules (one command per call, no Grep tool, `.scratch/`, parking on a refused command). |
| Planner | `docs/build/prompts/plan-prompt.md` | A (optional) | Only with `PLAN=1`. Planning measured no cheaper (below). |
| First-run kickoff | `docs/build/prompts/kickoff-prompt.md` | B | Older single-session prompt (`MODE=loop`). Not copied: the interactive prompt replaces it. |
| Release pass | `docs/build/prompts/release-prompt.md` | B | iOS simulator and Maestro items. Not copied. Write one if Photo Sorting has a release checklist. |
| Data layer spec | `docs/build/prompts/task-0-prompt.md` | B | Hello Inchy's schema. Write a "Task 0" for Photo Sorting's core if it has one. |

## Claude Code settings

| Piece | Where | Bucket | Notes |
| --- | --- | --- | --- |
| Allowlist and deny list | `.claude/settings.json` | A + B | Template keeps git, read-only shell and npm lines, and the deny list (no force-push, no push to main, no `.env`). Remove the Expo, Maestro, simctl and Metro lines; add the new stack's test and lint commands. |
| One command per call hook | `scripts/one-command-hook.mjs` | A | Only active when `HARNESS_BUILD=1` (renamed from `INCHY_BUILD`). |
| Read guard hook | `scripts/read-guard-hook.mjs` | A | Refuses a whole-file read over 200 lines in unattended runs. Edit its exempt paths if the docs move. |
| `/build` command | `.claude/commands/build.md` | A | |
| Personal settings | `.claude/settings.local.json` | C | Gitignored, per machine. |

## Scripts

All are Node 22 ESM, with no dependencies except `typescript` for the symbol index. They need Node 22 even if Photo Sorting isn't a Node project.

| Piece | Bucket | What it does |
| --- | --- | --- |
| `run-build.sh`, `lib/launch-menu.sh` | A | The unattended runner: modes, quota guard, stall timer, usage logging, `.stop-build`. Uses `caffeinate` and `osascript` (Mac only, skipped elsewhere). `MODE=release` and `MODE=loop` need prompts the kit doesn't copy. |
| `quota-guard.mjs`, `lib/quota.mjs` | A | Won't start a session at 80% of the five-hour or weekly window. |
| `build-feed.mjs` | A | Live one-line-per-action feed in the Terminal. Its "Simulator and Maestro" phase is harmless elsewhere. |
| `watch-build.mjs`, `watch-build.html`, `lib/status.mjs`, `lib/qa.mjs` | A | Live web viewer at http://localhost:4545, with the Answer tab for questions. Its question helper prompt names the app; the kit swaps the name. |
| `build-usage.mjs`, `measure-usage.mjs`, `session-stats.mjs`, `token-profile.mjs`, `lib/stats.mjs`, `lib/profile.mjs` | A | Token and cost measuring (`logs/build/usage.csv`, `quality.csv`). |
| `build-summary.mjs` | A | Summary since the last one: items, parked, new questions. |
| `refused-commands.mjs` | A | Lists commands the build was refused, with allow or don't advice. Has Metro rules that never match elsewhere. |
| `check-ledger.mjs`, `lib/ledger.mjs` | A | Gate: every ledger item is in its CR's checklist. |
| `move-answered.mjs`, `lib/move-answered.mjs` | A | Moves answered questions out of `questions.md`. |
| `next-batch.mjs`, `next-bundle.mjs`, `lib/pick.mjs`, `lib/bundles.mjs` | A | Picks a session's CRs from the backlog bundles and `Builds on`. |
| `find.mjs`, `symbol-index.mjs`, `lib/symbols.mjs`, `lib/dossier.mjs`, `lib/suggest.mjs` | A, TypeScript only | Symbol index of `src/` and `app/` TypeScript. Pin `typescript` to 6.0 (`npm i -D typescript@~6.0.3`); TypeScript 7 broke the parser API (4 tests fail). For a Python or Swift project these find nothing useful: leave planning off. |
| `check-blueprint.mjs`, `context-pack.mjs`, `lib/pack.mjs`, `plan-dossier.mjs`, `suggest-bundles.mjs`, `cr-graph.mjs`, `strip-task-bundles.mjs`, `lib/blueprint.mjs` | A (optional) | Planner, blueprints and task bundles (`PLAN=1`). |
| `scripts/tests/*.test.mjs` | A | `node --test scripts/tests/*.test.mjs`. All 82 pass in a fresh copy with `typescript@~6.0.3`. |
| `sync-issues.mjs`, `sync-board.mjs`, `lib/board*.mjs` | A (optional) | Board sync, with `--board`. |
| `proto-spec.mjs` | B | Measures an HTML prototype element with Playwright. Only if Photo Sorting has an HTML prototype. |
| `sim-screenshot.sh` | B | iOS simulator screenshots. Expo only. |
| `build-avatars.mjs`, `build-notices.mjs`, `bundle-emoji.mjs`, `emoji-import.mjs`, `bundle-migrations.mjs`, `make-placeholder-sounds.mjs`, `lib/emoji-select.mjs` | not harness | Hello Inchy app build steps. Don't copy. |

## Hello Inchy only (rewrite or drop)

The Expo and React Native stack, iOS, Maestro, Expo Go, EAS and TestFlight; design tokens, `design/generator/`, the prototype and `npm run design:build`; Playpen Sans; the screen codes (C, S, P, T, A); the domain words (Combo, Parent sign-off, gift tray, caterpillar wall, reward vs gift); the custom ESLint rule against raw style values; the dev-only seed routes. Keep the **ideas** (tokens only, a component layer, text in one strings file, domain words list) if Photo Sorting has a UI.

## Lessons the harness carries (keep them)

- Docs first; user stories are the running total; a CR never holds a rule the stories don't.
- A numbered checklist in each CR, with the owner's words for anything visual, checked by `check-ledger`. Things only implied by stories or a prototype get dropped by the builder (Hello Inchy, 20 November 2026).
- The builder never waits: it records a choice in `questions.md` and carries on, or parks the item `[!]`.
- One commit per item, push to `dev`, owner merges to `main`.
- Unattended sessions: one command per Bash call, no Grep tool, scratch in `.scratch/`, read ranges not whole files. These came from the refused-command logs.
- Bundle CRs by code area so a session reads the code once; tiny CRs are expensive.

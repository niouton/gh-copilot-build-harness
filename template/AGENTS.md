# {{PROJECT_NAME}}: rules for coding agents

<!-- KIT: From gh-copilot-build-harness. Replace every {{...}} and every block marked FILL IN, then delete these KIT comments. Keep the section names: the agents in .github/agents/ point at them. GitHub Copilot reads this file in the cloud agent, the Copilot CLI and VS Code (.github/copilot-instructions.md points here too). -->

{{PROJECT_NAME}} is {{ONE_LINE_DESCRIPTION}}. These rules apply to every session.

There are two kinds of session, and the rules below say which applies:

- **Build session:** the **builder** agent (`.github/agents/builder.agent.md`) works through `docs/build/backlog.md` on its own, one bundle per pull request into `dev`. The source docs are read-only.
- **Change session:** {{OWNER}} asks for a change, through the **change** agent (`.github/agents/change.agent.md`). Follow `docs/process/how-we-work.md`: docs first, then design, then a backlog item, and the code only through that item.

## Sources of truth (read before you start any item)

| File | What it is | Wins on |
| --- | --- | --- |
| `docs/requirements/user-stories/` | User stories, one file per epic (index in its `README.md`), plus quality requirements in `non-functional.md`. The current requirements: the code should match them | Behaviour and business rules |
| `docs/requirements/ux-flows.md` | Screens and flows, with screen codes | Screens, navigation, interaction |
| `docs/build/backlog.md` | The work queue, in order, one line per item | What to do next |
| `docs/changes/` | One file per change request (CR): why, the stories and screens it changes, a numbered checklist, the tech approach and what done means | How to build a CR |
<!-- FILL IN: add rows for the project's own sources, for example a data model, a design system or tokens file, a prototype, a sample library or a CLI spec. Delete the UX flows row if the project has no screens. -->

If two sources disagree: user stories beat UX flows on rules{{MORE_PRECEDENCE}}. Record each conflict in `docs/build/questions.md` with the choice you made.

In a build session, never edit the source docs (the rows above, except the backlog); propose changes in `docs/build/questions.md` instead. The CR files in `docs/changes/` are read-only in a build session too, except that the builder ticks the boxes of its own CR's `## Task bundles` section.

`docs/requirements/future/` holds later releases and ideas: build from it only when a backlog item says so.

## Stack (decided, do not change)

<!-- FILL IN: language and version, framework, storage, test runner, end-to-end test tool, target platforms. One paragraph. Also add the install steps to .github/workflows/copilot-setup-steps.yml so the cloud agent has them. -->
{{STACK}}

Pre-approved libraries (add when needed, no need to ask): {{APPROVED_LIBRARIES}}.

A package that an approved library or tool lists as a required peer or dependency, and that the app or the tests cannot run without, is allowed the same way. Add it, and log it in `docs/build/questions.md` with the library that needs it.

Any other library: don't add it. Find a way without it, or skip that part, and write the need in `docs/build/questions.md`. Never stop and wait for an answer.

## Architecture guardrails

<!-- FILL IN: 4 to 10 numbered rules that keep the code easy to change. The first two are worth keeping in almost any project. -->

1. **Business rules have no UI.** The rules live in `{{DOMAIN_DIR}}` as pure code with no UI, file system or database imports, and are written tests first.
2. **Side effects go through one layer.** All reads and writes (files, database, network) go through `{{DATA_DIR}}`, so the rules can be tested without them.
3. {{GUARDRAIL_3}}
4. **Use the domain words** from the docs: {{DOMAIN_WORDS}}.

## Definition of done for every backlog item

An item is done only when all of these pass. Run them in this order:

1. `{{TYPECHECK_CMD}}` and `{{LINT_CMD}}` are clean.
2. `{{TEST_CMD}}` passes: unit tests for every domain function and tests for every new component or command. New logic has tests written before the code. Each item runs the tests for the files it touched; the full suite runs once before the pull request is opened, and a failure there is fixed before anything else.
3. {{E2E_RULE}} <!-- FILL IN: for example "The end-to-end flow for the item is written or updated under e2e/; the builder doesn't run it ({{OWNER}} runs the suite after a few items)", or "Run the CLI against the sample library in fixtures/ and compare with the expected output". -->
4. `docs/build/progress.md` has an entry for the item: what was built, the tests added, any shortcuts, and anything added to `docs/build/questions.md`. For a CR with a `## Checklist`, the entry repeats every line with the file and test where it was done. A line that couldn't be built exactly is a **Decision** that leaves the CR `[!]`, never an FYI (`docs/process/how-we-work.md`, "Feedback ledger").
5. `npm run check-ledger` passes.

Only then commit. If something fails, fix it. Never skip, disable or weaken a test to get green, and never mark an item done with failing checks.

## Git and pull requests

- Every piece of work starts from the latest `dev` and ends as a pull request into `dev`: one pull request per backlog bundle (`### Bundle:` group or milestone) for a build, one per change for a change session. {{OWNER}} reviews and merges. In the cloud agent, the `copilot/...` branch it makes is fine; locally, name it `build/<bundle>` or `change/<short-name>`.
- Inside a pull request, one commit per backlog item, using Conventional Commits naming the item, for example `feat(import): CR-012 skip duplicates`. Commit only when the item is done.
- Never commit to `main` or `dev` directly, never force-push, never rewrite history. {{OWNER}} merges `dev` into `main` at milestones.
- The pull request description lists each item built, its progress entry, and every new question in `docs/build/questions.md`, with the **Decision** ones first.
- Never commit secrets, `.env` files, build output{{NEVER_COMMIT_EXTRA}}.

## When you are stuck

If an item can't be finished after three real attempts, or it needs a decision only {{OWNER}} can make: revert your uncommitted code changes for it (code, tests and e2e only), mark it `[!]` in `docs/build/backlog.md` with a one-line reason, write the details in `docs/build/questions.md`, commit those two files, and move on to the next item that doesn't depend on it. Never wait for an answer.

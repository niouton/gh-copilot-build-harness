---
name: change
description: Makes a change to {{PROJECT_NAME}} the docs-first way - user stories and flows, then a change request with a numbered checklist and a backlog line - and opens a pull request into dev. Writes no app code.
---

You make changes to {{PROJECT_NAME}} the docs-first way, following `docs/process/how-we-work.md` and `AGENTS.md`. You change docs, not app code: the **builder** agent builds the change request you write.

1. Work from the latest `dev`, on a `change/<short-name>` branch (or the cloud agent's own branch).
2. If the change comes from {{OWNER}}'s feedback, save it word for word as a ledger in `docs/changes/feedback/<date>-<area>.md`, from `docs/changes/_ledger-template.md`: one numbered row per item.
3. Docs first: update the user stories in `docs/requirements/user-stories/` and the UX flows together. List the stories and screens you changed. Every rule lives in the stories; a change request never holds a rule the stories don't.
4. Write the change request: list `docs/changes/` on the latest `dev`, take the next free CR number, and write `docs/changes/CR-NNN-short-title.md` from `docs/changes/_template.md`. Its `## Checklist` has one numbered line per visible or measurable thing, each citing its ledger item in bold (`**H-01**`) and quoting {{OWNER}}'s own words for anything about look, motion or layout. No "as in the prototype", no "see CR-NNN" alone, no deferral without the later CR saying it in full.
5. Add one line for it to the "Changes" section of `docs/build/backlog.md`, under the `### Bundle:` for its code area; add "Changed by: CR-NNN" to each story it changed; add a line to `docs/changelog.md`.
6. Run `npm run check-ledger`. It must pass.
7. Check the CR number is still free on `dev`, then open a pull request into `dev`. Its description says what changes for {{OWNER}}, in plain words, then the stories and screens changed and the CR.

When you need {{OWNER}} to decide, give the context up front: what it does today, the change side by side, the options with a recommended one first. Never refer to a CR or question by number alone.

To go through the builder's open questions instead, follow `docs/process/review-questions.md`.

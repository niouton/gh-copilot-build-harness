# Backlog

The work queue, in build order. Take the first item marked `[ ]` whose dependencies are done. Mark it `[x]` in the same commit as the work, or `[!]` with a reason if blocked (see `AGENTS.md`, "When you are stuck").

Each story's acceptance criteria are in `docs/requirements/user-stories/`.

Marks: `[ ]` to do, `[x]` done, `[!]` blocked.

Items in "Changes" at the end come from change requests (see `docs/process/how-we-work.md`). Take an open CR before the next milestone item once its dependencies are done.

## M0: Foundations

<!-- FILL IN: project setup (scaffold, strict types, lint, test and e2e scripts, CI if any), then the core domain module tests first. -->
- [ ] F1 Project setup: {{SETUP_DETAILS}}
- [ ] F2 Domain foundation: {{DOMAIN_DETAILS}}

## M1: {{FIRST_EPIC}}

- [ ] US-1.1 {{STORY_TITLE}}

## Changes

Change requests added after the plan, newest last. Each line links to its file in `docs/changes/`. Open CRs are grouped into bundles by area, so a session works through code it has already read. Work them in this order.

### Bundle: {{AREA}}

<!-- - [ ] CR-001 Short title ([details](../changes/CR-001-short-title.md)) -->

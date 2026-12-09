# Questions

The build session adds questions here with the choice it made, and keeps going. {{OWNER}} answers them; an answer that changes behaviour or looks becomes a change (see `docs/process/how-we-work.md`).

Format: `- [ ] Q-NNN Short title (item): question. Chose: ... Why: ...` and tick it when answered. The short title is under 60 characters, in plain words.

This file holds only open questions. Answered ones move, by `node scripts/move-answered.mjs`, to `docs/changes/questions/CR-NNN-questions.md` (the CR the question names) or to `docs/build/questions-archive.md` (no CR).

Write each question so that {{OWNER}}, who has not seen the code, can decide from it (see `docs/process/review-questions.md`):
- Start with the user story and the screen code, for example `(US-2.1, <screen code>)`.
- Number the points. Put **Decision:** in front of each point that needs a choice, and **FYI:** in front of one that only records a call you made. Most points are FYI.
- Name the screenshot that shows it, as a path under `docs/screenshots/<item-id>/`.
- Say how to reach the screen or run the command.
- For each **Decision:** point, add these lines under it:
  - `- Options: A: short label - what happens | B: short label - what happens`
  - `- Recommended: A` (and why in a few words)
  - `- Screenshots: docs/screenshots/<item-id>/<file>.png`
  - `- Reach: how to open the screen`

## Needs {{OWNER}}

Parked work and commands the builder couldn't run (with the exact command or allowlist line).

## Open

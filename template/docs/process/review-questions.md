# Reviewing the builder's questions

How a change session walks {{OWNER}} through `docs/build/questions.md`. The goal is that {{OWNER}} can decide without having seen the code, and never has to guess what a question is about.

## Starting a review

Paste this in a change session:

> Review the open questions in `docs/build/questions.md` with me, following `docs/process/review-questions.md`. Start with the oldest open one.

## Before the first question

Count the open questions (`grep -c '^- \[ \] Q-' docs/build/questions.md`), and say how many hold a real decision (a point marked **Decision:**), how many are FYI only, and which look out of date. Start with the ones that need a decision.

## How a question is presented

One question at a time. For each:

1. **What it is about**, in one plain sentence, with the user story and screen code.
2. **What the builder did**, as a short list in plain words. Mark which points need a decision.
3. **How to see it** in the app, so {{OWNER}} can try it.
4. **A picture** (from `docs/screenshots/<item-id>/`, or rendered from the prototype), checked to show what the words say.
5. **The real decision**, with what happens for each option, a recommendation and the reason.
6. **What is already settled**, so the same thing is never asked twice.

Never refer to a CR or question by number alone: give the old behaviour and the new one side by side.

## Recording the answer

1. Tick it `[x]` in `docs/build/questions.md` and add "**Answered <date> ({{OWNER}}): ...**".
2. If the answer changes behaviour or looks, follow `docs/process/how-we-work.md` (stories and flows first, then a CR).
3. If the answer is "fine as built", still write the builder's rule into the stories when it isn't there.
4. Commit and push to `dev` with a message naming the question, for example `docs: Q-046 accepted`.

## Keep a running count

Open each question with its place in the queue ("Q-073, 3 of 10 left").

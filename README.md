# GitHub Copilot build harness

The docs-first way of building that started in Hello Inchy, set up for GitHub Copilot: user stories first, change requests with numbered checklists, word-for-word feedback ledgers, a backlog the agent builds on its own, and questions recorded instead of waiting. The Claude Code version is `niouton/claude-build-harness`; the docs and the checker scripts are the same, the agent wiring differs.

## What's in it

| Part | Where it lands in a project | What it does |
| --- | --- | --- |
| `AGENTS.md` | repo root | The standing rules: sources of truth, stack, guardrails, definition of done, git and pull requests. Read by Copilot's cloud agent, the Copilot CLI and VS Code. |
| `.github/copilot-instructions.md` | `.github/` | Points VS Code chat and code review at `AGENTS.md`. |
| `.github/agents/builder.agent.md` | `.github/agents/` | The **builder** agent: builds the next backlog bundle, tests first, and opens one pull request into `dev`. |
| `.github/agents/change.agent.md` | `.github/agents/` | The **change** agent: feedback ledger, user stories, CR with a numbered checklist, backlog line, pull request into `dev`. No app code. |
| `.github/workflows/copilot-setup-steps.yml` | `.github/workflows/` | Installs Node 22 and the harness scripts for the cloud agent (add the stack's setup). |
| `.github/ISSUE_TEMPLATE/` | `.github/ISSUE_TEMPLATE/` | "Build the next bundle" and "Change request" issues to assign to Copilot. |
| `docs/` templates | `docs/` | How we work, reviewing questions, backlog, progress, questions, CR and ledger templates, user stories index, changelog. |
| `scripts/` (this package) | `scripts` → `node_modules/gh-copilot-build-harness/scripts`, or a copy in `scripts/` when set up from the zip | `check-ledger`, `move-answered`, `next-batch`, `next-bundle`, `find`, `symbol-index`, `cr-graph`, `suggest-bundles`, with 33 tests. |

Left out on purpose (Claude Code only): the unattended runner `run-build.sh`, the quota guard, usage and cost measuring, the build watcher, the planner and the hooks. Copilot's cloud agent runs each build as its own session and pull request, so it needs none of them.

## Start a new project

1. Create the repo on GitHub with `main`, then a `dev` branch. Clone it and work on `dev`.
2. In the repo root, with Node 22:
   ```
   npm i -D github:niouton/gh-copilot-build-harness
   npx harness-init "Project Name" --github owner/repo
   ```
   It copies the template (never overwriting a file), links `scripts/`, adds the `harness` block and npm scripts to `package.json`, and `.scratch/` and `node_modules/` to `.gitignore`.
3. Fill in every gap: `grep -rn '{{' --include='*.md' .` (stack, approved libraries, guardrails, test commands), and add the stack's setup to `copilot-setup-steps.yml`.
4. Commit everything (the `scripts` link and `package-lock.json` too), push `dev`, and merge it into `main`: the setup steps workflow and the agents must be on the default branch for the cloud agent.
5. Because this harness repo is private, give the cloud agent read access to it: create a fine-grained token with read access to `gh-copilot-build-harness`, and add it as the secret `HARNESS_TOKEN` in the project repo's **copilot** environment (Settings > Environments).
6. Write the first docs the docs-first way: the user stories, then the M0 and M1 lines of the backlog. The **change** agent can do this with you.

### Without access to this repo (from a zip)

Where the machine that sets up the project can't reach this GitHub repo:

1. Download the zip (`gh-copilot-build-harness-<version>.zip`) and unzip it anywhere, for example `~/Downloads/gh-copilot-build-harness/`.
2. In the new repo's root (on `dev`), with Node 22: `node ~/Downloads/gh-copilot-build-harness/bin/init.mjs "Project Name" --github owner/repo`. Run from an unzipped copy, it **copies** the scripts into `scripts/` (no link, no dependency on this repo) and adds only `typescript` to `devDependencies`.
3. `npm install` (from the public npm registry; it only fetches TypeScript, which `find` and `repo-map` need), then `npm run test:scripts` should pass all 33.
4. Carry on from step 3 above. Skip step 5: nothing needs this repo, so no `HARNESS_TOKEN`.

To update the scripts later, unzip the newer kit and copy its `scripts/` over the project's `scripts/`.

## Day to day

- **A change or feedback:** open a "Change request" issue, write the feedback in your words, assign it to Copilot and pick the **change** agent. Or in VS Code chat or the Copilot CLI (`copilot --agent change`), describe it. You get a pull request into `dev` with the stories, the CR and the backlog line. Review and merge.
- **A build:** open a "Build the next bundle" issue and assign it to Copilot with the **builder** agent. It builds the next bundle and opens a pull request into `dev`. Review the pull request and the new questions in `docs/build/questions.md`, then merge. One bundle per issue; open the next when you've merged.
- **Questions:** ask the change agent to "review the open questions with me" (`docs/process/review-questions.md`). Answers that change behaviour become a change request.
- **Milestone:** merge `dev` into `main`.

## Change the harness

Edit it here, run `npm test`, bump `version`, push. Projects update their scripts with `npm update gh-copilot-build-harness`. The template files are copied once, so a change to an agent or a process doc is copied into each project by hand (or by re-running `npx harness-init` after deleting the file to refresh).

#!/usr/bin/env node
// Sets up the build harness in the repo you run it from (the repo root):
//
//   npm i -D github:niouton/gh-copilot-build-harness
//   npx harness-init "Project Name" [--owner Guilly] [--github owner/repo]
//
// - copies the starter files from template/ (AGENTS.md, .github/ with Copilot's instructions, the builder and
//   change agents, the setup steps and issue templates, and docs/), filling in the project name and owner, and never
//   overwriting a file that is already there;
// - links scripts/ to node_modules/gh-copilot-build-harness/scripts, so `node scripts/...` and
//   the agents' commands work, and `npm update gh-copilot-build-harness` updates them;
// - adds the "harness" block and the harness npm scripts to package.json, and the build lines to .gitignore.
// Every {{...}} left in the copied files is a fill-in: grep -rn '{{' --include='*.md' .
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync, symlinkSync, appendFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
const owner = opt('--owner', 'Guilly');
const github = opt('--github', '');
const name = args[0];
if (!name) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 13).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }

const kit = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = process.cwd();
const copied = [], skipped = [];

function walk(dir) {
  return readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
}
for (const src of walk(join(kit, 'template'))) {
  const rel = relative(join(kit, 'template'), src);
  const dest = join(root, rel);
  if (existsSync(dest)) { skipped.push(rel); continue; }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, readFileSync(src, 'utf8').replaceAll('{{PROJECT_NAME}}', name).replaceAll('{{OWNER}}', owner));
  copied.push(rel);
}

if (!existsSync(join(root, 'scripts'))) {
  symlinkSync('node_modules/gh-copilot-build-harness/scripts', join(root, 'scripts'));
  console.log('Linked scripts/ to node_modules/gh-copilot-build-harness/scripts.');
} else console.log('scripts/ already exists: left alone (the harness expects it to link to node_modules/gh-copilot-build-harness/scripts).');

const pkgPath = join(root, 'package.json');
const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : { name: root.split('/').pop(), private: true };
pkg.harness = { name, owner, ...(github ? { github } : {}), ...(pkg.harness || {}) };
pkg.scripts = {
  'check-ledger': 'node scripts/check-ledger.mjs',
  'move-answered': 'node scripts/move-answered.mjs',
  'test:scripts': 'node --test scripts/tests/*.test.mjs',
  'repo-map': 'node scripts/symbol-index.mjs',
  ...(pkg.scripts || {}),
};
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

const gi = join(root, '.gitignore');
if (!(existsSync(gi) && /^\.scratch\/$/m.test(readFileSync(gi, 'utf8')))) {
  appendFileSync(gi, '\n# Build harness\n.scratch/\nnode_modules/\n');
}

console.log(`Copied ${copied.length} files.`);
if (skipped.length) console.log(`Skipped (already there, left alone):\n  ${skipped.join('\n  ')}`);
console.log(`\nNext: fill in every {{...}} (grep -rn '{{' --include='*.md' .), then commit, scripts/ link and package-lock.json included,\nand push to the default branch so the cloud agent picks up .github/workflows/copilot-setup-steps.yml.`);

#!/usr/bin/env node
// Moves answered questions out of docs/build/questions.md (see scripts/lib/move-answered.mjs). Safe to re-run.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { moveAnswered } from './lib/move-answered.mjs';

const src = 'docs/build/questions.md';
const crFiles = new Map(readdirSync('docs/changes').map((n) => [/^(CR-\d+)/.exec(n)?.[1], n]).filter(([k]) => k));
const { kept, byCr, archive } = moveAnswered(readFileSync(src, 'utf8'), new Set(crFiles.keys()));
const dry = process.argv.includes('--dry');
console.log(`${[...byCr.values()].flat().length} to CR files (${byCr.size} CRs), ${archive.length} to the archive`);
if (dry) process.exit(0);
const addTo = (path, header, blocks) => {
  const old = existsSync(path) ? readFileSync(path, 'utf8') : header;
  const at = old.indexOf('\n- [');
  const body = blocks.join('\n') + '\n';
  writeFileSync(path, at < 0 ? `${old.trimEnd()}\n\n${body}` : `${old.slice(0, at + 1)}${body}${old.slice(at + 1)}`);
};
for (const [cr, blocks] of byCr) {
  const name = crFiles.get(cr);
  addTo(`docs/changes/questions/${cr}-questions.md`, `# ${cr} questions\n\nQuestions the build raised while building [${name}](../${name}), with Guilly's answers. Newest first. Moved here from \`docs/build/questions.md\` once answered.\n`, blocks);
}
if (archive.length) addTo('docs/build/questions-archive.md', '# Answered questions with no CR\n', archive.map((a) => a.text));
writeFileSync(src, kept);

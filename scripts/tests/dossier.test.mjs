import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mentions, declarations, findName, findScreen, storySection, prototypeBlock, importers } from '../lib/dossier.mjs';

const index = '# Symbol index\n\n## src/a/P4Rewards.tsx (30 lines)\n3-5  const X = 1;\n7-20  export function P4Rewards()\n\n## src/b/list.ts (9 lines)\n1-9  export const addReward = (r) => r\n';

test('mentions finds paths, names, screens and stories', () => {
  const m = mentions('Change `addReward` in `src/b/list.ts` and screen P4 (US-7.1). Also `docs/prototype/index.html#P4`.');
  assert.deepEqual(m.names, ['addReward']);
  assert.ok(m.paths.includes('src/b/list.ts'));
  assert.deepEqual(m.screens, ['P4']);
  assert.deepEqual(m.stories, ['US-7.1']);
});
test('declarations, findName and findScreen use the index', () => {
  const d = declarations(index);
  assert.equal(d.length, 3);
  assert.equal(findName(d, 'addReward')[0].path, 'src/b/list.ts');
  assert.equal(findScreen(d, 'P4').length, 2);
  assert.equal(findName(d, 'nope').length, 0);
});
test('storySection returns one story', () => {
  const t = '## US-7.1 A\nbody a\n\n## US-7.2 B\nbody b\n';
  assert.equal(storySection(t, 'US-7.1'), '## US-7.1 A\nbody a');
});
test('prototypeBlock returns the screen block', () => {
  const b = prototypeBlock('const X = 1;\nconst P4 = () => html`\n  a\n`;\nconst Y = 2;\n', 'P4');
  assert.equal(b.first, 2);
  assert.match(b.text, /a/);
  assert.doesNotMatch(b.text, /Y = 2/);
});
test('importers finds modules importing a base name', () => {
  assert.deepEqual(importers({ 'x.ts': "import { a } from '../b/list';", 'y.ts': '' }, 'list'), ['x.ts']);
});

test('mentions expands a screen range like S1 to S4', () => {
  assert.deepEqual(mentions('Screens S1 to S4 and C7').screens.sort(), ['C7', 'S1', 'S2', 'S3', 'S4']);
});

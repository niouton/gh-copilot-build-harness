import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suggest, render } from '../lib/suggest.mjs';

const f = (path, lines, layer) => ({ path, lines, layer });
test('suggest orders layers and cuts a layer at the cap, keeping folders together', () => {
  const files = [f('src/screens/a/S1.tsx', 900, 2), f('src/data/w.ts', 300, 0), f('src/screens/a/S2.tsx', 900, 2), f('src/screens/b/S3.tsx', 100, 2), f('src/components/X.tsx', 200, 1)];
  const b = suggest(files, 1500, 0);
  assert.deepEqual(b.map((x) => x.title), ['Logic and data', 'Shared components', 'Screens: a', 'Screens: a and b']);
  assert.equal(b[2].lines, 900); // folder a alone is over the cap, so it is split by file
  assert.equal(b[3].lines, 1000);
  const small = suggest([f('src/screens/a/S1.tsx', 400, 2), f('src/screens/b/S2.tsx', 400, 2)], 1500, 0);
  assert.equal(small.length, 1);
  assert.equal(small[0].title, 'Screens: a and b');
});
test('a small CR gets no task bundles', () => {
  assert.deepEqual(suggest([f('src/data/w.ts', 300, 0), f('src/screens/a/S1.tsx', 900, 2)], 1500), []);
});
test('render writes a Task bundles stub with Do, Where and Check', () => {
  const text = render('CR-9', suggest([f('src/data/w.ts', 300, 0)], 1500, 0));
  assert.match(text, /^## Task bundles/);
  assert.match(text, /- \[ \] \*\*Task bundle 1: Logic and data\*\*/);
  assert.doesNotMatch(text, /TODO/);
  assert.match(text, /Check: `npx jest src\/data`/);
});

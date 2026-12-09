import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBundles, nextBundle, bundlePrompt } from '../lib/bundles.mjs';

const cr = ['# CR-9 x', '', '## Task bundles', '', '- [x] **Task bundle 1: Data**', '  - Do: store it', '  - Check: `npx jest a`', '- [ ] **Task bundle 2: Screens**', '  - Do: draw it', '- [ ] **Task bundle 3: Tutorial**', '  - Do: coach marks', '', '## Done when', 'x'].join('\n');

test('parseBundles reads bundles, their ticks and bodies', () => {
  const b = parseBundles(cr);
  assert.equal(b.length, 3);
  assert.equal(b[0].done, true);
  assert.equal(b[1].title, 'Screens');
  assert.match(b[0].body, /store it/);
  assert.doesNotMatch(b[2].body, /Done when/);
});
test('a CR without a Bundles section gives null', () => {
  assert.equal(parseBundles('## Tasks\n- [ ] **Task CR-1.1: x**'), null);
  assert.equal(nextBundle(null), null);
});
test('nextBundle picks the first open bundle and knows the last', () => {
  const n = nextBundle(parseBundles(cr));
  assert.equal(n.bundle.n, 2);
  assert.equal(n.index, 1);
  assert.equal(n.last, false);
  const all = parseBundles(cr.replace('- [ ] **Task bundle 2', '- [x] **Task bundle 2'));
  assert.equal(nextBundle(all).last, true);
  assert.equal(nextBundle(parseBundles(cr.replaceAll('- [ ]', '- [x]'))), null);
});
test('bundlePrompt tells a middle bundle to commit and stop, and the last to finish the CR', () => {
  const mid = bundlePrompt('CR-9', nextBundle(parseBundles(cr)));
  assert.match(mid, /Task bundle 2 of 3/);
  assert.match(mid, /then stop/);
  assert.match(mid, /task bundle <n>/);
  const last = bundlePrompt('CR-9', nextBundle(parseBundles(cr.replace('- [ ] **Task bundle 2', '- [x] **Task bundle 2'))));
  assert.match(last, /LAST bundle/);
  assert.match(last, /definition of done from AGENTS\.md/);
});

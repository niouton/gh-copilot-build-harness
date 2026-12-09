import test from 'node:test';
import assert from 'node:assert/strict';
import { moveAnswered, crOf } from '../lib/move-answered.mjs';

const text = [
  '# Questions', '', '## Needs Guilly', '',
  '- [ ] Q-2 (CR-5, P1): open one', '  more text', '',
  '- [x] Q-1 (CR-5, P1): answered **Answered 2026-12-01 (Guilly): ok.**', '  detail line', '',
  '- [x] Q-3 (tooling): no cr **Answered 2026-12-01 (Guilly): ok.**',
  '- [x] Q-4 (CR-99, P2): cr without a file',
].join('\n');

test('open stay, answered go to their CR or the archive', () => {
  const r = moveAnswered(text, new Set(['CR-5']));
  assert.match(r.kept, /Q-2/);
  assert.doesNotMatch(r.kept, /Q-1|Q-3/);
  assert.deepEqual([...r.byCr.keys()], ['CR-5']);
  assert.match(r.byCr.get('CR-5')[0], /detail line/);
  assert.deepEqual(r.archive.map((a) => a.text.slice(0, 9)), ['- [x] Q-3', '- [x] Q-4']);
});
test('a CR in the first parentheses wins over a later mention', () => {
  assert.equal(crOf('- [x] Q-9 (CR-1, P1): see CR-2\n  CR-3'), 'CR-1');
  assert.equal(crOf('- [x] Q-9 (tooling): later CR-7 fixes it'), 'CR-7');
});
test('running again changes nothing', () => {
  const r = moveAnswered(text, new Set(['CR-5']));
  assert.equal(moveAnswered(r.kept, new Set(['CR-5'])).kept, r.kept);
});

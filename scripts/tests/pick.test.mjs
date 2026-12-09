import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseGroups, basePick, buildsOn, openIds, pickSession } from '../lib/pick.mjs';

const backlog = ['## Changes', '### Bundle: One', '- [ ] CR-1 a', '- [x] CR-2 b', '- [ ] CR-3 c', '### Bundle: Two', '- [ ] CR-4 d', '- [!] CR-5 e'].join('\n');

test('parseGroups lists open CRs per group', () => {
  assert.deepEqual(parseGroups(backlog), [{ name: 'One', open: ['CR-1', 'CR-3'] }, { name: 'Two', open: ['CR-4'] }]);
});
test('basePick takes a group and the next one when they fit', () => {
  const g = parseGroups(backlog);
  assert.deepEqual(basePick(g, 4).take, ['CR-1', 'CR-3', 'CR-4']);
  assert.deepEqual(basePick(g, 2).take, ['CR-1', 'CR-3']);
});
test('buildsOn expands ranges, openIds includes parked CRs', () => {
  assert.deepEqual(buildsOn('**Builds on:** CR-048 to CR-051  **x**').sort(), ['CR-048', 'CR-049', 'CR-050', 'CR-051']);
  assert.deepEqual(buildsOn('**Builds on:** CR-047, CR-048'), ['CR-047', 'CR-048']);
  assert.deepEqual([...openIds(backlog)].sort(), ['CR-1', 'CR-3', 'CR-4', 'CR-5']);
});

const ctxOf = (o) => ({ hasBundles: (id) => (o.big || []).includes(id), buildsOn: (id) => (o.deps || {})[id] || [], isOpen: (id) => (o.open || []).includes(id), files: (id) => new Set((o.files || {})[id] || []), ahead: o.ahead || [] });

test('a CR with task bundles first runs alone', () => {
  const r = pickSession(['B', 'C'], 4, ctxOf({ big: ['B'] }));
  assert.deepEqual(r.ids, ['B']);
});
test('no task bundles: the base pick is unchanged', () => {
  assert.deepEqual(pickSession(['A', 'C'], 4, ctxOf({})).ids, ['A', 'C']);
});
test('small CRs are brought forward before a big one unless they depend on unbuilt work or share files', () => {
  const ctx = ctxOf({ big: ['B'], open: ['B'], deps: { C: ['B'] }, files: { B: ['x.ts'], F: ['x.ts'], D: ['d.ts'], E: ['e.ts'] }, ahead: ['G'] });
  const r = pickSession(['A', 'B', 'C', 'D'], 5, { ...ctx, ahead: ['E', 'F'] });
  assert.deepEqual(r.ids, ['A', 'D', 'E']);
  assert.ok(r.skipped.some((s) => s.startsWith('C builds on B')));
  assert.ok(r.skipped.some((s) => s.startsWith('F shares files with B')));
});
test('the batch limit stops the bringing forward', () => {
  const r = pickSession(['A', 'B', 'D', 'E'], 2, ctxOf({ big: ['B'], open: ['B'] }));
  assert.deepEqual(r.ids, ['A', 'D']);
});

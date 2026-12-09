import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLedger, checklistSection, checklistIds, checkLedgers } from '../lib/ledger.mjs';

const LEDGER = `# Home feedback

| Id | Guilly's words | Settled | CR |
| --- | --- | --- | --- |
| H-01 | "Too high." | Tick at the start. | CR-059 |
| H-02 | "Bold text." | Bold, 16 pt. | CR-059 |
| H-03 | "A note." | Nothing to change. | none |
| H-04 | "Both." | Split. | CR-059, CR-061 |
`;

const CR = (lines) => `# CR-059 Home top

## Why

Text.

## Checklist

${lines}

## Screens and design

- **H-02** mentioned outside the checklist does not count.
`;

test('parseLedger reads ids and CRs, and skips the header and "none"', () => {
  assert.deepEqual(parseLedger(LEDGER), [
    { id: 'H-01', crs: ['CR-059'] },
    { id: 'H-02', crs: ['CR-059'] },
    { id: 'H-03', crs: [] },
    { id: 'H-04', crs: ['CR-059', 'CR-061'] },
  ]);
});

test('checklistSection stops at the next heading, and is null without one', () => {
  assert.match(checklistSection(CR('1. **H-01** Tick.')), /H-01/);
  assert.doesNotMatch(checklistSection(CR('1. **H-01** Tick.')), /outside/);
  assert.equal(checklistSection('# CR\n\n## Why\n'), null);
});

test('checklistIds reads single and grouped ids from numbered lines only', () => {
  const ids = checklistIds('1. **H-01** One.\n2. **H-09, H-10** Two.\n- **H-05** not numbered\n');
  assert.deepEqual([...ids].sort(), ['H-01', 'H-09', 'H-10']);
});

test('checkLedgers passes when every mapped item is in its CR checklist', () => {
  const crs = new Map([
    ['CR-059', CR('1. **H-01** Tick.\n2. **H-02** Bold.\n3. **H-04** Half.')],
    ['CR-061', '# CR-061\n\n## Checklist\n\n1. **H-04** Other half.\n'],
  ]);
  assert.deepEqual(checkLedgers([{ name: 'home.md', text: LEDGER }], crs), []);
});

test('checkLedgers names a missing item, a missing checklist and a missing CR file', () => {
  const crs = new Map([
    ['CR-059', CR('1. **H-01** Tick.\n2. **H-04** Half.')],
    ['CR-061', '# CR-061\n\n## Why\n'],
  ]);
  assert.deepEqual(checkLedgers([{ name: 'home.md', text: LEDGER }], crs), [
    "home.md: H-02 is not cited (as **H-02**) in a numbered line of CR-059's checklist",
    'home.md: H-04 maps to CR-061, which has no ## Checklist section',
  ]);
  assert.deepEqual(checkLedgers([{ name: 'home.md', text: '| H-07 | "x" | y | CR-099 |' }], new Map()), [
    'home.md: H-07 maps to CR-099, which has no file in docs/changes/',
  ]);
});

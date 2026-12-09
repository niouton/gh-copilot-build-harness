import { test } from 'node:test';
import assert from 'node:assert/strict';
import { symbolsOf, renderIndex, indexSections } from '../lib/symbols.mjs';

const SRC = `import { x } from './x';

/** Doc comment */
export function fixedNumber(goal: Goal, current: number): number | null {
  if (!goal) return null;
  return current;
}

export const clamp = (n: number) => Math.max(1, n);

export const Component = (props: Props) => {
  return <View />;
};

export type Pair = {
  a: number;
  b: number;
};

interface Local { id: string }

function helper() {}

export default Component;
`;

test('lists top-level declarations with exact line ranges and signatures', () => {
  const s = symbolsOf('a.tsx', SRC);
  const f = s.find((x) => x.text.includes('fixedNumber'));
  assert.equal(f.first, 4);
  assert.equal(f.last, 7);
  assert.equal(f.text, 'export function fixedNumber(goal: Goal, current: number): number | null');
  assert.equal(f.exported, true);
  assert.equal(SRC.split('\n').slice(f.first - 1, f.last).join('\n').startsWith('export function fixedNumber'), true);
});

test('arrow constants keep a one-line header and components lose their body', () => {
  const s = symbolsOf('a.tsx', SRC);
  assert.equal(s.find((x) => x.text.startsWith('export const clamp')).text, 'export const clamp = (n: number) => Math.max(1, n);');
  const c = s.find((x) => x.text.startsWith('export const Component'));
  assert.equal(c.text, 'export const Component = (props: Props) =>');
  assert.equal(c.first, 11);
  assert.equal(c.last, 13);
});

test('types, interfaces and unexported functions are listed; imports are not', () => {
  const s = symbolsOf('a.tsx', SRC);
  assert.ok(s.some((x) => x.text.startsWith('export type Pair')));
  const local = s.find((x) => x.text.startsWith('interface Local'));
  assert.equal(local.exported, false);
  assert.ok(s.some((x) => x.text === 'function helper()'));
  assert.ok(!s.some((x) => x.text.includes('import')));
});

test('the rendered index can be read back by path', () => {
  const text = renderIndex([{ path: 'src/a.ts', lines: 24, symbols: symbolsOf('src/a.ts', SRC) }, { path: 'src/empty.ts', lines: 1, symbols: [] }]);
  const sections = indexSections(text);
  assert.deepEqual(Object.keys(sections), ['src/a.ts', 'src/empty.ts']);
  assert.match(sections['src/a.ts'], /^4-7  export function fixedNumber/m);
  assert.match(sections['src/empty.ts'], /no top-level declarations/);
});

test('indexSections keeps every line of a section, not only the first', async () => {
  const { indexSections } = await import('../lib/symbols.mjs');
  const s = indexSections('## a.ts (3 lines)\n1-2  x\n3-3  y\n\n## b.ts (1 lines)\n1-1  z\n');
  assert.equal(s['a.ts'], '1-2  x\n3-3  y');
  assert.equal(s['b.ts'], '1-1  z');
});

// The next open task bundle of a CR, for the builder agent.
//
//   node scripts/next-bundle.mjs CR-057            the prompt text for the next open bundle (nothing if none)
//   node scripts/next-bundle.mjs CR-057 --open     the number of open bundles (0 when none or no ## Task bundles)
import { readFileSync, readdirSync } from 'node:fs';
import { parseBundles, nextBundle, bundlePrompt } from './lib/bundles.mjs';

const [id, flag] = process.argv.slice(2);
let bundles = null;
try {
  const f = readdirSync('docs/changes').find((n) => n.startsWith(`${id}-`));
  if (f) bundles = parseBundles(readFileSync(`docs/changes/${f}`, 'utf8'));
} catch { /* no such file */ }
if (flag === '--open') { console.log(bundles ? bundles.filter((b) => !b.done).length : 0); process.exit(0); }
const next = nextBundle(bundles);
if (next) console.log(bundlePrompt(id, next));

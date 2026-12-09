// The project this harness is running in: read from the "harness" block of the repo's package.json
// (run from the repo root). { "harness": { "name": "Photo Sorting", "github": "owner/repo" } }
import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

let cached;
export function project() {
  if (cached) return cached;
  let pkg = {};
  try { pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')); } catch {}
  const h = pkg.harness || {};
  cached = { name: h.name || pkg.name || basename(process.cwd()), github: h.github || '', owner: h.owner || 'the owner', folder: basename(process.cwd()) };
  return cached;
}

// A path made relative to the repo root, also for absolute paths logged from another clone of the same repo.
export function repoRelative(p) {
  const folder = project().folder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return (p || '').replace(process.cwd() + '/', '').replace(new RegExp(`^.*/${folder}/`), '');
}

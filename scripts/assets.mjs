// Stamps a content hash onto every local css/js reference, in every page.
//
//   node scripts/assets.mjs
//
// There is no build step here, so a stylesheet referenced bare keeps being
// served from the browser's cache after it changes. That bites hardest when a
// page's HTML and its script move together: an old data file with a new script
// leaves the page blank. The hash changes only when the file does, so caches
// stay useful and never go stale.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const SUBDIRS = ['newsletter', 'orgs'];

const hash = file => crypto.createHash('sha1')
  .update(fs.readFileSync(path.join(ROOT, file))).digest('hex').slice(0, 8);

const pages = [
  ...fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).map(f => [f, 0]),
  ...SUBDIRS.flatMap(d => fs.existsSync(path.join(ROOT, d))
    ? fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html')).map(f => [`${d}/${f}`, 1])
    : []),
];

const cache = new Map();
const stampOf = rel => {
  if (!cache.has(rel)) cache.set(rel, fs.existsSync(path.join(ROOT, rel)) ? hash(rel) : null);
  return cache.get(rel);
};

let touched = 0;
for (const [file, depth] of pages) {
  const full = path.join(ROOT, file);
  const original = fs.readFileSync(full, 'utf8');
  const out = original.replace(
    /(href|src)="((?:\.\.\/)?(?:css|js)\/[A-Za-z0-9_.-]+\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,
    (m, attr, ref) => {
      const rel = ref.replace(/^\.\.\//, '');
      const v = stampOf(rel);
      return v ? `${attr}="${ref}?v=${v}"` : m;
    });
  if (out !== original) { fs.writeFileSync(full, out); touched++; }
}
console.log(`assets stamped — ${touched} file(s) rewritten`);

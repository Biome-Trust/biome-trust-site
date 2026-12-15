// Keeps the header and footer identical across every page without a build step.
//
//   node scripts/chrome.mjs
//
// Each page carries <!--CHROME:HEAD--> … <!--/CHROME:HEAD--> and the FOOT pair.
// This script rewrites whatever sits between the markers. The files in the repo
// stay complete, valid HTML — GitHub Pages serves them as-is.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

// [label, href, children?] — a third entry turns the item into a dropdown in
// the header and a nested group in the footer.
const NAV = [
  ['Home', 'index.html'],
  ['About', 'about.html'],
  ['Our Work', 'our-work.html', [
    ['Mangaroa Farms', 'mangaroa-farms.html'],
    ['Ma Earth', 'ma-earth.html'],
  ]],
  ['Gifts', 'gifts.html'],
  ['Connect', 'connect.html'],
];

const chevron =
  '<svg class="sub-chev" width="11" height="11" viewBox="0 0 24 24" fill="none" ' +
  'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" ' +
  'aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';

const headNav = NAV.map(([label, href, kids]) => kids
  ? `      <div class="nav-item has-sub">
        <a href="${href}">${label}${chevron}</a>
        <div class="subnav">
${kids.map(([kl, kh]) => `          <a href="${kh}">${kl}</a>`).join('\n')}
        </div>
      </div>`
  : `      <a href="${href}">${label}</a>`).join('\n');

const footNav = NAV.map(([label, href, kids]) => kids
  ? `        <a href="${href}">${label}</a>
${kids.map(([kl, kh]) => `        <a class="foot-sub" href="${kh}">${kl}</a>`).join('\n')}`
  : `        <a href="${href}">${label}</a>`).join('\n');

const HEAD = `
<header class="site-head">
  <div class="wrap">
    <a class="brand" href="index.html">
      <img src="img/biome-trust-logo.png" alt="Biome Trust">
    </a>
    <button class="nav-toggle" aria-label="Menu" aria-expanded="false">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
    <nav class="site-nav">
${headNav}
    </nav>
  </div>
</header>
`.trim();

const FOOT = `
<footer class="site-foot">
  <div class="wrap">
    <div>
      <img class="foot-logo" src="img/biome-trust-logo.png" alt="Biome Trust">
      <h4>Explore</h4>
      <nav class="foot-nav">
${footNav}
        <a href="https://biome-trust.github.io/biome-impact-report-2026/" target="_blank" rel="noopener">Impact Report 2026</a>
      </nav>
    </div>
    <div>
      <h4>Stay close</h4>
      <p class="fine" style="color:#a9b8a7;margin-bottom:14px">Occasional stories and updates from Biome Trust and the projects we back.</p>
      <form class="foot-form" data-klaviyo-signup novalidate>
        <input class="nl-email" type="email" name="email" placeholder="Your email" aria-label="Your email" autocomplete="email" required>
        <button class="btn btn-tan" type="submit">Sign up</button>
      </form>
      <p class="note nl-status" role="status" aria-live="polite" style="color:#a9b8a7"></p>
      <div class="foot-social">
        <a href="https://www.instagram.com/biometrust.earth/" target="_blank" rel="noopener" aria-label="Instagram">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/></svg>
        </a>
        <a href="https://www.linkedin.com/company/biometrust/" target="_blank" rel="noopener" aria-label="LinkedIn">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.5v6M7.5 7.6v.1M11.5 16.5v-3.2a2 2 0 0 1 4 0v3.2"/></svg>
        </a>
        <a href="https://www.x.com/biometrust" target="_blank" rel="noopener" aria-label="X">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4l16 16M20 4L4 20"/></svg>
        </a>
      </div>
    </div>
    <div class="foot-legal">
      <p>Biome Trust · 52 Mangaroa Valley Road, Upper Hutt, WLG 5371</p>
      <p>Rewilding resources for planetary health and regeneration.</p>
    </div>
  </div>
</footer>
`.trim();

const between = (src, tag, body) => {
  const re = new RegExp(`(<!--CHROME:${tag}-->)[\\s\\S]*?(<!--/CHROME:${tag}-->)`);
  if (!re.test(src)) return { src, ok: false };
  return { src: src.replace(re, `$1\n${body}\n$2`), ok: true };
};

let touched = 0;
for (const file of fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))) {
  const full = path.join(ROOT, file);
  const original = fs.readFileSync(full, 'utf8');
  let out = original;
  const h = between(out, 'HEAD', HEAD); out = h.src;
  const f = between(out, 'FOOT', FOOT); out = f.src;
  if (!h.ok || !f.ok) { console.warn(`  ! ${file} — missing ${!h.ok ? 'HEAD' : ''}${!h.ok && !f.ok ? ' and ' : ''}${!f.ok ? 'FOOT' : ''} markers`); continue; }
  if (out !== original) { fs.writeFileSync(full, out); touched++; console.log(`  ✓ ${file}`); }
}
console.log(`chrome synced — ${touched} file(s) rewritten`);

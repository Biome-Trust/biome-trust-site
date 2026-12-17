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

// The header follows the shape of the client's own build: a short centred nav
// with two dropdowns, and Connect as a filled button on the right. Labels and
// grouping are his; the hrefs are this site's real pages.
const NAV = [
  ['About', 'about.html'],
  ['Giving', 'gifts.html', [
    ["Gifts we've made", 'gifts.html'],
    ['Our approach', 'our-work.html'],
  ]],
  ['Initiatives', 'our-work.html', [
    ['Mangaroa Farms', 'mangaroa-farms.html'],
    ['Earth Fellows', 'earth-fellows.html'],
    ['Ma Earth', 'ma-earth.html'],
  ]],
  ['Newsletter', 'newsletter.html'],
];

// The right-hand button. His says "Sign in"; this site has nowhere to sign in,
// so it carries the same weight for the action this site does have.
const CTA = ['Connect', 'connect.html'];

// The three sister sites, as his footer lists them.
const SISTER = [
  ['mangaroa.org', 'https://mangaroa.org'],
  ['earthschool.nz', 'https://earthschool.nz'],
  ['maearth.com', 'https://maearth.com'],
];

// Footer columns, his grouping.
const FOOT_COLS = [
  ['Biome', [
    ['About', 'about.html'],
    ['Newsletter', 'newsletter.html'],
    ['Impact report', 'https://biome-trust.github.io/biome-impact-report-2026/'],
    ['Contact', 'connect.html'],
  ]],
  ['Giving', [
    // His wording. Note this site says "gifts" everywhere else, including the nav.
    ["Grants we've made", 'gifts.html'],
    ['Our approach', 'our-work.html'],
  ]],
  ['Initiatives', [
    ['Mangaroa Farms', 'mangaroa-farms.html'],
    ['Earth Fellows', 'earth-fellows.html'],
    ['Ma Earth', 'ma-earth.html'],
    // The sister sites sit under the initiatives they belong to, not in a row
    // of their own above the fold of the footer.
    ...SISTER,
  ]],
];

const SUBDIRS = ['newsletter'];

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

const HEAD = `
<header class="site-head">
  <div class="wrap">
    <a class="brand" href="index.html">
      <img src="img/biome-trust-logo.png" alt="Biome Trust">
    </a>
    <nav class="site-nav">
${headNav}
      <a class="nav-cta" href="${CTA[1]}">${CTA[0]}</a>
    </nav>
    <a class="head-cta" href="${CTA[1]}">${CTA[0]}</a>
    <button class="nav-toggle" aria-label="Menu" aria-expanded="false">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
  </div>
</header>
`.trim();

const FOOT = `
<footer class="site-foot">
  <div class="wrap">
    <div class="foot-top">
      <div class="foot-brand">
        <img class="foot-logo" src="img/biome-trust-logo.png" alt="Biome Trust">
        <div class="foot-signup">
          <p class="foot-signup-h">Get updates from the Biome ecosystem</p>
          <form class="nl-form" data-klaviyo-signup novalidate>
            <input class="nl-email" type="email" name="email" placeholder="Enter your email" aria-label="Your email" autocomplete="email" required>
            <button class="nl-btn" type="submit">Subscribe</button>
          </form>
          <p class="nl-status" role="status" aria-live="polite"></p>
        </div>
        <div class="foot-social">
        <a href="https://www.instagram.com/biometrust.earth/" target="_blank" rel="noopener" aria-label="Instagram">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/></svg>
        </a>
        <a href="https://www.facebook.com/biometrust.earth" target="_blank" rel="noopener" aria-label="Facebook">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M15.2 8.4h-1.4a1.8 1.8 0 0 0-1.8 1.8v1.6h3l-.45 3h-2.55V21"/></svg>
        </a>
        <a href="https://www.linkedin.com/company/biometrust/" target="_blank" rel="noopener" aria-label="LinkedIn">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.5v6M7.5 7.6v.1M11.5 16.5v-3.2a2 2 0 0 1 4 0v3.2"/></svg>
        </a>
        <a href="https://www.x.com/biometrust" target="_blank" rel="noopener" aria-label="X">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4l16 16M20 4L4 20"/></svg>
        </a>
        <a href="https://bsky.app/profile/biometrust.earth" target="_blank" rel="noopener" aria-label="Bluesky">
        <svg width="19" height="19" viewBox="0 0 568 501" fill="currentColor" aria-hidden="true"><path d="M123.121 33.664C188.241 82.553 258.281 181.681 284 234.873c25.719-53.192 95.759-152.32 160.879-201.209C491.866-1.612 568-28.906 568 57.946c0 17.345-9.945 145.713-15.778 166.555-20.275 72.453-94.155 90.933-159.875 79.748 114.875 19.551 144.097 84.311 80.986 149.071-119.86 122.992-172.272-30.859-185.702-70.281-2.462-7.227-3.614-10.608-3.631-7.733-.017-2.875-1.169.506-3.631 7.733-13.43 39.422-65.842 193.273-185.702 70.281-63.111-64.76-33.889-129.52 80.986-149.071-65.72 11.185-139.6-7.295-159.875-79.748C9.945 203.659 0 75.291 0 57.946 0-28.906 76.134-1.612 123.121 33.664Z"/></svg>
        </a>
        </div>
      </div>
      <nav class="foot-cols">
${FOOT_COLS.map(([h, items]) => `        <div class="foot-col">
          <h3>${h}</h3>
${items.map(([l, href]) => href.startsWith('http')
    ? `          <a href="${href}" target="_blank" rel="noopener">${l}</a>`
    : `          <a href="${href}">${l}</a>`).join('\n')}
        </div>`).join('\n')}
      </nav>
    </div>

    <div class="foot-bottom">
      <div class="foot-left">
        <p class="foot-copy">&copy; <span id="foot-year">2026</span> Biome Trust Aotearoa</p>
        <p class="foot-addr">52 Mangaroa Valley Road, Upper Hutt, WLG 5371</p>
      </div>
      <p class="foot-powered">Powered by <a href="https://certified.app" target="_blank" rel="noopener">Certified</a></p>
      <p class="foot-meta">Rewilding resources for planetary health and regeneration.</p>
    </div>
  </div>
</footer>
`.trim();

const between = (src, tag, body) => {
  const re = new RegExp(`(<!--CHROME:${tag}-->)[\\s\\S]*?(<!--/CHROME:${tag}-->)`);
  if (!re.test(src)) return { src, ok: false };
  return { src: src.replace(re, `$1\n${body}\n$2`), ok: true };
};

// Pages one level down (newsletter/*.html) need every chrome link and image
// walked back up a directory. The chrome markup only ever uses site-root-relative
// paths, so prefixing is enough — no page-by-page special cases.
const upOne = body => body
  .replace(/(href|src)="(?!https?:|\/\/|#|mailto:|\.\.\/)([^"]+)"/g, '$1="../$2"');

// Root pages, then each subdirectory that holds pages.
const pages = [
  ...fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).map(f => [f, 0]),
  ...SUBDIRS.flatMap(d => fs.existsSync(path.join(ROOT, d))
    ? fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html')).map(f => [`${d}/${f}`, 1])
    : []),
];

let touched = 0;
for (const [file, depth] of pages) {
  const full = path.join(ROOT, file);
  const original = fs.readFileSync(full, 'utf8');
  const head = depth ? upOne(HEAD) : HEAD;
  const foot = depth ? upOne(FOOT) : FOOT;
  let out = original;
  const h = between(out, 'HEAD', head); out = h.src;
  const f = between(out, 'FOOT', foot); out = f.src;
  if (!h.ok || !f.ok) { console.warn(`  ! ${file} — missing ${!h.ok ? 'HEAD' : ''}${!h.ok && !f.ok ? ' and ' : ''}${!f.ok ? 'FOOT' : ''} markers`); continue; }
  if (out !== original) { fs.writeFileSync(full, out); touched++; console.log(`  ✓ ${file}`); }
}
console.log(`chrome synced — ${touched} file(s) rewritten`);

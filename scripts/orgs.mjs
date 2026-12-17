// Builds one profile page per organisation from data/orgs.json.
//
//   node scripts/orgs.mjs && node scripts/chrome.mjs && node scripts/assets.mjs
//
// Everything on these pages is the client's own published material, read off
// his build: the organisation's own words, the grants it has had, its projects,
// and the updates it has posted on Certified. Update photographs are hotlinked
// from the Certified PDS so they stay current; nothing is copied into the repo.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const orgs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/orgs.json'), 'utf8'));
const OUT = path.join(ROOT, 'orgs');
fs.mkdirSync(OUT, { recursive: true });

const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ext = '<svg class="foot-ext" width="9" height="9" viewBox="0 0 12 12" fill="none" '
  + 'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" '
  + 'aria-hidden="true"><path d="M3.5 8.5 8.5 3.5M4.6 3.5h3.9v3.9"/></svg>';

const blob = (did, cid) =>
  `https://certified.one/xrpc/com.atproto.sync.getBlob?did=${encodeURIComponent(did)}&cid=${cid}`;

const link = (href, label) => href
  ? `<a class="org-link" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}${ext}</a>` : '';

const fy = o => o.from == null ? ''
  : (o.from === o.to ? `FY${o.from}` : `FY${o.from} to FY${o.to}`);

const page = o => {
  const words = o.words.map(p => `<p>${esc(p)}</p>`).join('\n        ');
  const chips = o.chips.map(c => `<li>${esc(c)}</li>`).join('');
  const grants = o.grants.map(g =>
    `<li><time datetime="${esc(g.date)}">${esc(g.label)}</time><span class="org-amt">${esc(g.amount)}</span></li>`).join('\n        ');
  const projects = o.projects.map(p => `<li>${esc(p)}</li>`).join('\n        ');
  const updates = o.updates.map(u => {
    const shots = (u.images || []).length && o.did
      ? `<div class="up-shots">${u.images.map(cid =>
          `<img src="${esc(blob(o.did, cid))}" alt="" loading="lazy" decoding="async">`).join('')}</div>` : '';
    return `<li class="up">
          <p class="up-meta">${esc(o.name)} posted an update${u.dateLabel ? ` &middot; <time>${esc(u.dateLabel)}</time>` : ''}</p>
          ${u.title ? `<h3 class="up-title">${esc(u.title)}</h3>` : ''}
          ${u.project ? `<p class="up-project">Project: ${esc(u.project)}</p>` : ''}
          ${u.body ? `<p class="up-body">${esc(u.body)}</p>` : ''}
          ${shots}
        </li>`;
  }).join('\n        ');

  return `<!DOCTYPE html>
<html lang="en-NZ">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
<!-- Held back from search while 33 .tk placeholders are still in the copy.
     Remove this meta and robots.txt together once the client content lands. -->
<meta name="robots" content="noindex, nofollow">
<title>${esc(o.name)} — Biome Trust</title>
<meta name="description" content="${esc(o.tag || o.name)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../css/site.css">
</head>
<body>

<!--CHROME:HEAD-->
<!--/CHROME:HEAD-->

<article class="band band-paper org-page">
  <div class="wrap">
    <p class="org-back"><a href="../gifts.html">&larr; Grants we&rsquo;ve made</a></p>

    <figure class="org-banner"><img src="../img/grantees/${esc(o.slug)}.jpg" alt="" decoding="async"></figure>
    <h1 class="page-h1 org-h1">${esc(o.name)}</h1>
    ${o.tag ? `<p class="org-lede">${esc(o.tag)}</p>` : ''}

    ${words ? `<div class="org-words">
        <p class="eyebrow">In their words</p>
        ${words}
      </div>` : ''}

    <p class="org-links">${[link(o.site, (o.site || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')),
                           link(o.certified, 'Certified'), link(o.maearth, 'Ma Earth')].filter(Boolean).join('')}</p>

    ${chips ? `<ul class="org-chips">${chips}</ul>` : ''}

    ${o.endorsed.length ? `<section class="org-sec">
      <h2>Endorsed by</h2>
      <p class="org-endorsed">${o.endorsed.map(esc).join(' &middot; ')}</p>
    </section>` : ''}

    ${grants ? `<section class="org-sec">
      <h2>Grants from Biome &middot; ${o.grants.length}</h2>
      <ul class="org-grants">
        ${grants}
      </ul>
      ${fy(o) ? `<p class="org-span">${esc(fy(o))}</p>` : ''}
    </section>` : ''}

    ${projects ? `<section class="org-sec">
      <h2>Projects &middot; ${o.projects.length}</h2>
      <ul class="org-projects">
        ${projects}
      </ul>
    </section>` : ''}

    ${updates ? `<section class="org-sec" id="updates">
      <h2>Updates</h2>
      <ul class="org-updates">
        ${updates}
      </ul>
    </section>` : ''}
  </div>
</article>

<!--CHROME:FOOT-->
<!--/CHROME:FOOT-->

<script src="../js/site.js"></script>
</body>
</html>
`;
};

let n = 0;
for (const o of orgs) { fs.writeFileSync(path.join(OUT, `${o.slug}.html`), page(o)); n++; }
console.log(`org pages built — ${n}`);

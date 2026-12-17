# Biome Trust — website

## What this is
The Biome Trust site, built from the Figma wireframe board
[Biome Website Wireframe](https://www.figma.com/board/uOrIWlCiUKRR5TD4WaM3uE/Biome-Website-Wireframe).

The whole site lives here and is served from GitHub Pages, **home page included**. `index.html`
is the home page, ported from the live Squarespace homepage at biometrust.earth: the statement,
the current newsletter feature, two signposts and the mailing-list band. The header logo and the
nav's "Home" both point at it.

The live Squarespace site is still the public one. This is the build; nothing here has replaced
it yet, and every page carries `noindex` until the placeholder copy lands.

## Stack
Hand-written static HTML. No framework, no bundler, no build step. GitHub Pages serves root, so
**the file in the repo is the file served** — prove any prod question with a byte-diff.

## Pages
| File | Wireframe frame | State |
|---|---|---|
| `index.html` | — | Home — ported from the live Squarespace homepage |
| `about.html` | ABOUT | Purpose · Philosophy · Collaborators · Partners · CTA |
| `our-work.html` | INITIATIVES | Mangaroa · Ma Earth · Gifts, each with 4 cards |
| `gifts.html` | GIFTS | 2 featured stories + 68-giftee filterable directory |
| `newsletter.html` | — | Newsletter — signup + all 30 issues; each issue at `newsletter/<slug>.html` |
| `connect.html` | CONNECT | Contact form + newsletter opt-in |
| `mangaroa-farms.html` | Mangaroa Farms Brochure | Land cover, 9 offerings, year in figures |
| `ma-earth.html` | Ma Earth Brochure | Funding gap, rounds timeline, Round 3, highlights |
| `earth-fellows.html` | Earth Fellows Page | What it is + cohort grid |

## Newsletter
30 issues ported from the live Squarespace blog, newest first on `newsletter.html`,
one page each under `newsletter/`. The live site builds them three different ways —
the newest wraps clean markup in `.bt-nl`, the rest are native Squarespace blocks —
so `scripts/` has no part in this; the port was a one-off conversion that emits the
same `.bt-nl` markup for all of them. The `.bt-nl` CSS in `css/site.css` is the live
site's own newsletter stylesheet with the colours swapped for this site's tokens.

Images are local under `img/newsletter/<slug>/`, 1500px JPEG, ~49 MB for 237 files.
Nothing points at the Squarespace or Klaviyo CDNs.

To add an issue by hand: copy an existing page in `newsletter/`, keep the two CHROME
marker pairs, write the body inside `<div class="bt-nl">`, add a card to the
`.issues` grid in `newsletter.html`, then run `node scripts/chrome.mjs`.

## Shared chrome — the one rule that matters
The header and footer are **not** hand-edited per page. They live in `scripts/chrome.mjs`
and are written between `<!--CHROME:HEAD-->` / `<!--CHROME:FOOT-->` markers in every page.

```bash
node scripts/chrome.mjs
```

Change the nav, footer or social links **in that script**, then run it. Editing the markup inside
the markers by hand will be silently overwritten on the next run. Everything between the markers
is generated; everything outside them is yours.

This keeps complete static HTML in the repo (crawlable, works without JS) while having one source
for the chrome. It is not a build step — pages are valid and servable whether or not you run it.

## Sources of truth
- **Structure:** the Figma wireframe board (link above).
- **Copy and figures:** the [Impact Report 2026](https://biome-trust.github.io/biome-impact-report-2026/)
  (`biome-impact-report-2026/index.html` in the workspace). Every fact on this site is lifted from
  it verbatim. Never paraphrase client copy from memory — read it.
- **Giftee data:** `js/gifts-data.js`, 68 orgs extracted from the report's directory, which itself
  was pulled from the live biometrust.earth/gifts. Re-extract rather than hand-editing.
- **Design:** palette and band rhythm from the Impact Report; type scale, editorial feature blocks
  and directory chrome from `biome giftees page/biome-gifts-page-v2.html`.

## Design decisions
- **One stylesheet, `css/site.css`.** Tokens at the top. Change it there or not at all.
- **Palette** is the report's (`--green-dark #1e3a1f`, `--tan #c8a96e`, `--sage #849e8c`,
  `--cream #faf7f2`) crossed with the gifts page's warm neutrals (`--ink #23221e`, `--line #e6e4dd`),
  so all three Biome web properties read as one family.
- **Type:** Tiempos Headline (local woff2) for headings, Cormorant Garamond for pull quotes,
  Inter for everything else — the gifts page pairing.
- **Band rhythm:** never two full-bleed image bands back to back. An image band is always
  separated by a paper, cream or deep band. Inherited from the report; keep it.
- **Section anatomy:** eyebrow → serif h2 → lede → content. Copy an existing block rather than
  inventing new markup. Every section carries an anchor id.

## Placeholders — never guess a fact
Unverified copy and figures carry a `.tk` span (tan highlight) and a `.note` line saying exactly
what is needed. `grep -c 'class="tk"' *.html` is the honest measure of how finished this is.

Current count: **15** across 4 pages (earth-fellows 10, about 2, our-work 2, ma-earth 1).
The bulk is `earth-fellows.html` (10 cohort slots). The collaborator grid on `about.html` no
longer carries roles at all, so its two remaining placeholders are Matthew's philosophy
paragraphs.

## The ecosystem feed — the second build step

`data/ecosystem.json` powers "Latest from the ecosystem" on the home page. It is
generated, not hand-written. The source is the one the client's own build reads:
each grantee keeps an AT Protocol repo on the Certified PDS at `certified.one`,
and posts updates as `org.hypercerts.context.attachment` records with
`contentType: "update"`. Images arrive either as inline image blocks in the body
or in a top-level `content` array of blobs — most orgs use the second.

```
node scripts/ecosystem.mjs              refresh the feed
node scripts/ecosystem.mjs --discover   rebuild data/ecosystem-orgs.json first
```

`--discover` walks the client's sitemap for org DIDs. Only needed when orgs are
added, and it depends on his build being up. The ordinary run does not.

This happens at build time on purpose. Seventy-odd repos is far too much to fetch
on page load, and a static site has nowhere to cache it. The images themselves are
hotlinked from the PDS and lazy-loaded, so they stay current between runs; the
text does not. **The feed is a snapshot. Rerun the script to refresh it.**

Cards with fewer than three pictures are skipped: the collage is a three-image
layout and a short update renders as a gap.

## Gotchas

- **`--sage` is sage-600, not grey.** It was left at `#8c8c8c` when the palette
  was replaced from the client's build, which silently turned his green eyebrows
  and small-caps labels grey across the site. Two rules deliberately do *not*
  use it: the input placeholder and the footer's focus ring, both of which want
  a neutral. Check those if you change the variable again.
- **The home page's "What we do" sits on paper, not the sand band.** G asked for
  the beige out of that section specifically. `band-soft` still alternates
  elsewhere, so don't "fix" the inconsistency without asking.
- **`Earth Fellows` is not `Earth School Aotearoa`.** The client's build lists
  Earth School; this site has an Earth Fellows page and mentions Earth School
  separately on `our-work.html` and `mangaroa-farms.html`. Matching his label
  would point the wrong name at the wrong page.
- **The footer says "Grants we've made", the nav says "Gifts we've made".** That
  is deliberate as of this commit: G asked for his footer wording. The rest of
  the site still says gifts. Unresolved, not a typo.
- **The CTA band is `.band-deep` in the markup but renders white.** Every
  `.band-deep.cta-band` (all 38 pages) was flipped from deep green to white with ink text and
  a black button; the leaf photograph is the live site's own and was already a pale grey
  texture on white, so it needed no tinting. The class name is markup history, not a colour.
  Everything inside it (headings, lede, the signup input and button) is overridden in
  `css/site.css`. The footer is still the dark green band, which is why `.nl-status` carries
  its state as a class (`.is-error`) rather than an inline colour from `js/site.js`.
- **`img/biome-trust-logo.png` is a pure white PNG.** It was made for the report's dark bands. On
  the light header it is invisible, so `.brand img` knocks it back with `filter: brightness(0)`.
  If a dark-on-transparent logo ever arrives, drop the filter. The footer sits on `--green-dark`
  and uses the white original unfiltered.
- **UNDERGROUND carousel images are hotlinked** from the festival's own Squarespace CDN. Confirm
  usage rights or host copies here before launch.
- **Two images in `img/` are not photographs and should not be used as such.** `mangaroa.jpg` is a
  flat green swatch, and `kaupapa.jpg` is a flat green texture — both read as a colour block in a
  card. `maearth-band.jpg` is a logo lockup, fine on a small card but wrong behind a hero gradient.
  All three were swapped out for real frames; check any new image before wiring it in.
- **Pillar naming is unresolved.** Three different sets are in play: the wireframe says
  *Regeneration · Wellbeing · Education*; the wiki client page says *Environment · Education ·
  Wellbeing*; the Impact Report says *Environment · Education · Health*. The report's wording is
  used, flagged with a `.note` on `about.html`. Confirm before launch.
- **Headless Chrome `--window-size=390` does not emulate a phone.** It renders at desktop CSS width
  and crops, which looks like broken mobile layout but isn't. Use the browser pane's mobile preset
  (real device emulation) to check responsive behaviour.
- The workspace path contains a space, so the preview tool cannot resolve `.claude/launch.json`
  from the parent. Serve with `python3 -m http.server 4340` from this folder.

## Local preview
Any static server from the repo root will do:
```bash
python3 -m http.server 4340
```
Then <http://localhost:4340/index.html>.

On G's Mac the repo sits at `/Users/g/Desktop/Workspace AI/BIOME TRUST/biome-trust-site`, and
that path contains a space, which is why the preview tool cannot resolve `.claude/launch.json`
from the parent. Neither detail applies anywhere else.

## Working on this from claude.ai/code
The repo is public, so a cloud session can clone it without the Claude GitHub App. Cloud
sessions work on a branch and open a pull request rather than pushing to `main`, so nothing
reaches the live site until that PR is merged. Two things to know before editing from there:

- **Run `node scripts/chrome.mjs` after any nav or footer change**, same as locally. There is no
  CI doing it for you, and hand-edited chrome is silently overwritten on the next run.
- **There is no build step and no tests.** The check that matters is that every internal `href`
  and `src` resolves, and that each page still has exactly one `.site-head` and one `.site-foot`.

Deployment is GitHub Pages from `main`, so merging a PR publishes it, usually within a minute.

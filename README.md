# Biome Trust — website

The Biome Trust site, minus the home page. Home stays on Squarespace at
[biometrust.earth](https://biometrust.earth); these pages are served from GitHub Pages.

Built from the [Figma wireframe board](https://www.figma.com/board/uOrIWlCiUKRR5TD4WaM3uE/Biome-Website-Wireframe),
in the visual language of the [Impact Report 2026](https://biome-trust.github.io/biome-impact-report-2026/)
and the Gifts page redesign.

- **About** · **Our Work** · **Gifts** · **Connect**, plus brochure pages for Mangaroa Farms,
  Ma Earth and Earth Fellows.
- 68 giftees, filterable by theme, year and region.
- No framework, no build step. The file in the repo is the file served.

## Preview
```bash
python3 -m http.server 4340
```
<http://localhost:4340/index.html>

## Editing the header or footer
They are generated into every page from `scripts/chrome.mjs`:
```bash
node scripts/chrome.mjs
```
Do not hand-edit the markup between the `<!--CHROME:...-->` markers.

See [CLAUDE.md](CLAUDE.md) for the design system and gotchas, and [TODO.md](TODO.md) for what is
still outstanding.

# TODO — Biome Trust site

## Blocked on content from the client
1. **Matthew's two philosophy paragraphs** — `about.html#philosophy`. Nothing drafted on his behalf.
2. **Collaborators** — 14 names, roles and black-and-white portraits (`about.html#collaborators`).
3. **Earth Fellows cohort** — 10 names, focus areas, portraits. Also: are fellows named publicly at all?
4. **Centre for Strategic Philanthropy story** — two paragraphs + two milestone figures (`gifts.html#csp`).
5. **Studio** — what it is and who it is for. Appears in the wireframe under Ma Earth but nowhere in the Impact Report (`ma-earth.html#studio`).
6. **Global grants list** — the region filter on the Gifts page is wired and ready; no organisation is marked `global` yet, so selecting *Global* correctly returns nothing.
7. **Partner logo files** — real artwork for The Gift Trust, CSP, Silicon Valley F, EY. Confirm "Silicon Valley F" is Silicon Valley Community Foundation.

## Decisions needed
8. **Pillar naming.** Wireframe: *Regeneration · Wellbeing · Education*. Wiki: *Environment · Education · Wellbeing*. Impact Report: *Environment · Education · Health*. The report's wording is live on the site with a visible note. Pick one.
9. **Where the contact form posts.** No backend. Options: Klaviyo, a shared inbox, Formspree, or a Squarespace form embed. Also decide whether the newsletter checkbox should subscribe straight to the Klaviyo list (`UXun9v`, account `UZXSkU`).
10. **Whether the site keeps a filterable directory at all**, or defers to the Squarespace /gifts page. Currently this site carries the fuller 68-org version.

## Build
11. **Publish to GitHub Pages** — create the repo under the `biome-trust` org, push, enable Pages on `main` / root. Sits alongside `biome-impact-report-2026`.
12. **Host the UNDERGROUND carousel images locally**, or confirm hotlinking rights with the festival.
13. **Favicon + Open Graph images.** Neither is set on any page.
14. **Wire the footer newsletter form to Klaviyo.** It currently GETs to biometrust.earth/newsletter, which works but is a hand-off, not a signup.

## Nice to have
15. Real photography for the three purpose cards on `about.html` — currently borrowed Mangaroa frames.
16. A 404 page in the site's own design.
17. ~~Decide whether `index.html` stays a private contents page.~~ Done 2026-12-15 — the contents page was removed and `index.html` is now the home page.

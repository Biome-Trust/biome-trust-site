/* Builds data/ecosystem.json — the "Latest from the ecosystem" feed on the home page.
 *
 * The source is the same one the client's own build reads: each grantee keeps an
 * AT Protocol repo on the Certified PDS at https://certified.one, and posts updates
 * as `org.hypercerts.context.attachment` records with contentType "update".
 *
 * Two steps, both rerunnable:
 *   node scripts/ecosystem.mjs --discover   rebuilds data/ecosystem-orgs.json (the
 *                                           org -> DID map). Slow, hits the client's
 *                                           sitemap. Only needed when orgs are added.
 *   node scripts/ecosystem.mjs              rebuilds data/ecosystem.json from that map.
 *
 * This runs at build time, not in the browser: 70-odd repos is far too much to fetch
 * on page load, and a static site has nowhere to cache it. The page reads the JSON.
 * Rerun it whenever the feed should be refreshed.
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const PDS = 'https://certified.one/xrpc/';
const UA = { 'user-agent': 'biome-trust-site/1.0 (static site build)' };
const ORGS = 'data/ecosystem-orgs.json';
const OUT = 'data/ecosystem.json';
const MAX_CARDS = 12;
const MAX_IMAGES = 3;
const MIN_IMAGES = 3;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function xrpc(method, params) {
  const url = PDS + method + '?' + new URLSearchParams(params);
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: UA });
    if (res.ok) return res.json();
    if (res.status === 400 || res.status === 404) return null; // no such repo/collection
    await sleep(400 * (attempt + 1));
  }
  return null;
}

/* ---------- discovery ---------- */
// Every org page on the client's build names the DIDs it touches. We take the union,
// then keep only the repos that actually hold update records.
async function discover() {
  const base = 'https://biometrust-earth.vercel.app';
  const sitemap = await (await fetch(base + '/sitemap.xml', { headers: UA })).text();
  const pages = [...sitemap.matchAll(/<loc>([^<]*\/orgs\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  console.log(`org pages: ${pages.length}`);

  const dids = new Set();
  for (const page of pages) {
    const html = await (await fetch(page, { headers: UA })).text();
    for (const m of html.matchAll(/did(?::|%3A)plc(?::|%3A)([a-z0-9]{24})/g)) dids.add('did:plc:' + m[1]);
  }
  console.log(`distinct DIDs: ${dids.size}`);

  const orgs = [];
  for (const did of dids) {
    const repo = await xrpc('com.atproto.repo.describeRepo', { repo: did });
    if (!repo?.collections?.includes('org.hypercerts.context.attachment')) continue;
    orgs.push({ did, handle: repo.handle });
  }
  orgs.sort((a, b) => a.handle.localeCompare(b.handle));
  writeFileSync(ORGS, JSON.stringify(orgs, null, 2) + '\n');
  console.log(`wrote ${ORGS}: ${orgs.length} orgs`);
  return orgs;
}

/* ---------- the feed ---------- */
const blob = (did, cid) =>
  `https://certified.one/xrpc/com.atproto.sync.getBlob?did=${encodeURIComponent(did)}&cid=${cid}`;

const plain = (s) => (s || '').replace(/\s+/g, ' ').trim();

function fromDoc(doc) {
  const blocks = doc?.blocks || [];
  const text = [];
  const images = [];
  for (const { block } of blocks) {
    if (!block) continue;
    if (block.$type === 'pub.leaflet.blocks.text' && block.plaintext) text.push(plain(block.plaintext));
    if (block.$type === 'pub.leaflet.blocks.image' && block.image?.ref?.$link) {
      images.push({ cid: block.image.ref.$link, ...(block.aspectRatio || {}) });
    }
  }
  return { text, images };
}

async function build() {
  const orgs = JSON.parse(readFileSync(ORGS, 'utf8'));
  const cards = [];

  for (const { did, handle } of orgs) {
    const [attachments, profiles, orgRecs] = await Promise.all([
      xrpc('com.atproto.repo.listRecords', { repo: did, collection: 'org.hypercerts.context.attachment', limit: 50 }),
      xrpc('com.atproto.repo.listRecords', { repo: did, collection: 'app.certified.actor.profile', limit: 1 }),
      xrpc('com.atproto.repo.listRecords', { repo: did, collection: 'app.certified.actor.organization', limit: 1 }),
    ]);

    // The card design is a three-image collage, so an update with fewer than
    // three pictures has nothing to show. Skip those rather than render a gap.
    const hasImages = (r) =>
      (r.value?.content || []).filter((i) => i?.blob?.ref?.$link).length +
      (r.value?.description?.blocks || []).filter((b) => b.block?.$type === 'pub.leaflet.blocks.image').length >= MIN_IMAGES;

    const updates = (attachments?.records || [])
      .filter((r) => r.value?.contentType === 'update' && hasImages(r))
      .sort((a, b) => (b.value.createdAt || '').localeCompare(a.value.createdAt || ''));
    if (!updates.length) continue;

    const profile = profiles?.records?.[0]?.value || {};
    const orgRec = orgRecs?.records?.[0]?.value || {};
    const name = profile.displayName || handle.replace(/\.certified\.one$/, '');
    const avatarCid = profile.avatar?.image?.ref?.$link || profile.avatar?.ref?.$link || null;
    const avatar = avatarCid ? blob(did, avatarCid) : null;
    const site = orgRec.urls?.[0]?.url || null;

    const rec = updates[0].value;
    const { text, images } = fromDoc(rec.description);

    // Images arrive one of two ways: inline image blocks in the body, or a
    // top-level `content` array of blobs. Most orgs use the second.
    for (const item of rec.content || []) {
      const cid = item?.blob?.ref?.$link;
      if (cid && !images.some((i) => i.cid === cid)) images.push({ cid });
    }

    // The subject list points at the project this update belongs to. Its title is
    // the "Project: ..." line on the card, so resolve the collection record.
    let project = null;
    const subject = (rec.subjects || []).find((s) => s.uri?.includes('/org.hypercerts.collection/'));
    if (subject) {
      const rkey = subject.uri.split('/').pop();
      const got = await xrpc('com.atproto.repo.getRecord', { repo: did, collection: 'org.hypercerts.collection', rkey });
      project = got?.value?.title || null;
    }

    cards.push({
      org: name,
      orgSite: site,
      avatar,
      date: rec.createdAt || null,
      title: plain(rec.title),
      project,
      body: text.slice(0, 2).join(' '),
      images: images.slice(0, MAX_IMAGES).map((i) => ({ src: blob(did, i.cid), w: i.width || null, h: i.height || null })),
      more: Math.max(0, images.length - MAX_IMAGES),
    });
    console.log(`  ${name}: ${rec.createdAt?.slice(0, 10)} (${images.length} images)`);
  }

  cards.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const out = { builtAt: new Date().toISOString(), source: 'https://certified.one', cards: cards.slice(0, MAX_CARDS) };
  writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  console.log(`wrote ${OUT}: ${out.cards.length} cards of ${cards.length}`);
}

if (process.argv.includes('--discover') || !existsSync(ORGS)) await discover();
await build();

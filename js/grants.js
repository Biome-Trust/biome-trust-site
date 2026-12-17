/* Grants directory — the filtering, the two scopes and the two views.
   Data comes from js/gifts-data.js (window.GRANTS), which is built from the
   client's own published figures. No network calls: everything is in the page. */
(() => {
  const D = window.GRANTS;
  if (!D) return;

  const $ = id => document.getElementById(id);
  const grid = $('gf-grid'), empty = $('gf-empty'), count = $('gf-count');
  const q = $('gf-q'), themeWrap = $('gf-themes');
  const listPanel = $('gf-list'), mapPanel = $('gf-map'), worldPanel = $('gf-world');
  const filters = document.querySelector('.grants-filters');
  if (!grid) return;

  // The newest financial year in the data decides what "This year" means,
  // so the chip keeps working as later years are added.
  const THIS_FY = Math.max(...D.aotearoa.map(o => o.to || 0));

  let scope = 'aotearoa', view = 'list', theme = '', year = '';

  const esc = s => String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Theme chips, in the order the data gives them.
  themeWrap.innerHTML = D.themes.map(t =>
    `<button type="button" class="chip" data-theme="${esc(t)}">${esc(t)}</button>`).join('');

  const fyLabel = o => o.from === o.to ? `FY${o.from}` : `FY${o.from} to FY${o.to}`;

  const card = o => {
    const grants = `${o.grants} grant${o.grants === 1 ? '' : 's'}`;
    const upd = o.updates
      ? `<span class="org-upd">${o.updates} update${o.updates === 1 ? '' : 's'}</span>` : '';
    const href = o.url ? esc(o.url) : null;
    const open = href
      ? `<a class="org-card" href="${href}" target="_blank" rel="noopener">`
      : `<div class="org-card">`;
    const close = href ? '</a>' : '</div>';
    return `<li>${open}
      <figure class="org-shot"><img src="img/grantees/${esc(o.slug)}.jpg" alt="" loading="lazy" decoding="async"></figure>
      <div class="org-body">
        <p class="org-theme">${esc(o.theme)}</p>
        <h3 class="org-name">${esc(o.name)}</h3>
        <p class="org-tag">${esc(o.tag)}</p>
      </div>
      <p class="org-foot"><span>${grants} &middot; ${fyLabel(o)}</span>${upd}</p>
    ${close}</li>`;
  };

  const matches = () => {
    const term = (q.value || '').trim().toLowerCase();
    return D.aotearoa.filter(o => {
      if (theme && o.theme !== theme) return false;
      if (year === 'this' && o.to !== THIS_FY) return false;
      if (term && !(o.name + ' ' + o.tag + ' ' + o.theme).toLowerCase().includes(term)) return false;
      return true;
    });
  };

  const renderWorld = () => {
    const term = (q.value || '').trim().toLowerCase();
    const rows = D.worldwide.filter(w => !term || w.name.toLowerCase().includes(term));
    $('gf-world-list').innerHTML = rows.map(w =>
      `<li><span class="world-name">${esc(w.name)}</span><span class="world-years">${esc(w.years)}</span></li>`).join('');
    count.textContent = `${rows.length} organisation${rows.length === 1 ? '' : 's'}`;
  };

  const render = () => {
    const world = scope === 'worldwide';
    filters.hidden = world;
    worldPanel.hidden = !world;
    listPanel.hidden = world || view !== 'list';
    mapPanel.hidden = world || view !== 'map';

    if (world) { renderWorld(); return; }

    const rows = matches();
    count.textContent = `${rows.length} organisation${rows.length === 1 ? '' : 's'}`;
    grid.innerHTML = rows.map(card).join('');
    empty.hidden = rows.length > 0;
    if (view === 'map') drawMap(rows);
  };

  // The map: the outline and the region bubbles from the dataset, sized by how
  // many organisations sit in each region. The bubbles count every organisation
  // on file, so the note says so whenever a filter is narrowing the list.
  const drawMap = rows => {
    const shell = $('gf-map-shell');
    const m = D.map;
    if (!m) { shell.innerHTML = '<p class="map-empty">No map data.</p>'; return; }
    const pinned = m.regions.reduce((a, r) => a + r.n, 0);
    const bubbles = m.regions.map(r => `
      <g class="map-region" tabindex="0" role="img" aria-label="${esc(r.name)}, ${r.n} organisation${r.n === 1 ? '' : 's'}">
        <circle cx="${r.cx}" cy="${r.cy}" r="${r.r}"></circle>
        <text x="${r.cx}" y="${r.cy}" dy="0.36em">${r.n}</text>
        <title>${esc(r.name)} — ${r.n} organisation${r.n === 1 ? '' : 's'}</title>
      </g>`).join('');
    shell.innerHTML =
      `<svg class="map-svg" viewBox="${m.viewBox}" role="group" aria-label="Where we have given across Aotearoa">
         <path class="map-land" d="${m.land}"></path>${bubbles}
       </svg>` +
      `<p class="map-note">${pinned} of ${D.aotearoa.length} organisations have a region on file${
         rows.length !== D.aotearoa.length ? '. The map shows every region, not the filtered list' : ''}.</p>`;
  };

  document.querySelectorAll('[data-scope]').forEach(b => b.addEventListener('click', () => {
    scope = b.dataset.scope;
    document.querySelectorAll('[data-scope]').forEach(x => {
      const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on);
    });
    render();
  }));

  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view;
    document.querySelectorAll('[data-view]').forEach(x => {
      const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on);
    });
    render();
  }));

  // Chips toggle off when you click the one that is already on.
  filters.addEventListener('click', e => {
    const b = e.target.closest('[data-theme], [data-year]');
    if (!b) return;
    if (b.dataset.theme != null) theme = (theme === b.dataset.theme) ? '' : b.dataset.theme;
    else year = (year === b.dataset.year) ? '' : b.dataset.year;
    filters.querySelectorAll('.chip').forEach(x => x.classList.toggle('on',
      (x.dataset.theme != null && x.dataset.theme === theme) ||
      (x.dataset.year != null && x.dataset.year === year)));
    render();
  });

  q.addEventListener('input', render);
  render();
})();

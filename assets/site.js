// Site behaviour: theme toggle, EN/DA switch, nav state, filter chips.
(function () {
  var root = document.documentElement;
  var path = location.pathname.replace(/index\.html$/, '');
  var isDa = path === '/da/' || path.indexOf('/da/') === 0;
  var rel = isDa ? path.slice(3) : path;           // path without /da
  if (rel === '') rel = '/';

  // ---- theme ----
  var btn = document.getElementById('theme-toggle');
  function paintTheme() {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (!btn) return;
    var label = dark ? (isDa ? 'Skift til lyst tema' : 'Switch to light mode')
                     : (isDa ? 'Skift til mørkt tema' : 'Switch to dark mode');
    btn.setAttribute('aria-label', label); btn.title = label;
  }
  if (btn) btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('site-theme', next); } catch (e) {}
    paintTheme();
  });
  paintTheme();

  // ---- nav ----
  var pages = { home: '/', about: '/about.html', pubs: '/publications.html', blog: '/blog/' };
  var da = { home: 'Forside', about: 'Om mig', pubs: 'Publikationer', blog: 'Blog' };
  var current = rel === '/' ? 'home' : rel.indexOf('/about') === 0 ? 'about'
              : rel.indexOf('/publications') === 0 ? 'pubs' : rel.indexOf('/blog/') === 0 ? 'blog' : '';
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    var k = a.getAttribute('data-nav');
    a.href = (isDa ? '/da' : '') + pages[k];
    if (isDa) a.textContent = da[k];
    if (k === current && a.closest('.site-header')) a.setAttribute('aria-current', 'page');
  });
  var brand = document.querySelector('[data-brand]');
  if (brand && isDa) brand.href = '/da/';

  // ---- language switch ----
  var ls = document.getElementById('lang-switch');
  if (ls) {
    var paired = ['/', '/about.html', '/publications.html', '/blog/', '/bayesian.html'];
    var target;
    if (isDa) target = rel;
    else if (paired.indexOf(rel) >= 0) target = '/da' + rel;
    else if (rel.indexOf('/blog/') === 0) target = '/da/blog/';
    else target = '/da/';
    ls.href = target;
    ls.textContent = isDa ? 'EN' : 'DA';
    var t = isDa ? 'Switch to English' : 'Skift til dansk';
    ls.setAttribute('aria-label', t); ls.title = t;
    ls.addEventListener('click', function () { try { localStorage.setItem('site-lang', isDa ? 'en' : 'da'); } catch (e) {} });
  }
  if (isDa) {
    root.lang = 'da';
    var tr = { built: 'Bygget med', email: 'E-mail', and: 'og', site: 'Sider', elsewhere: 'Andre steder',
      tag: 'Bayesiansk dataanalyse, gennemregnet.', ftext: 'Noter, kode og artikler af Mads Christian Hansen, skrevet i København.' };
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n'); if (tr[k]) el.textContent = tr[k];
    });
  }

  // ---- chips ----
  var LBL = { 'All': 'Alle', 'Fundamentals': 'Grundlæggende', 'Hierarchical models': 'Hierarkiske modeller',
    'Model checking': 'Modelkontrol', 'Model comparison': 'Modelsammenligning', 'Gaussian processes': 'Gaussiske processer',
    'Priors': 'Priorer', 'Forecasting': 'Prognoser', 'Journal': 'Tidsskrift', 'Preprint': 'Preprint', 'Thesis': 'Afhandling' };
  var label = function (s) { return isDa && LBL[s] ? LBL[s] : s; };
  document.querySelectorAll('[data-cat-label]').forEach(function (el) { el.textContent = label(el.getAttribute('data-cat-label')); });
  if (isDa) document.querySelectorAll('[data-reading]').forEach(function (el) { el.textContent = el.textContent.replace('min read', 'min læsning'); });

  function wire(chips, onStyle, offStyle, items, keyOf) {
    function pick(v) {
      chips.forEach(function (c) {
        var on = c.getAttribute('data-filter') === v;
        c.setAttribute('style', on ? onStyle : offStyle); c.setAttribute('aria-pressed', on);
      });
      items.forEach(function (it) { it.classList.toggle('is-hidden', !(v === 'All' || keyOf(it) === v)); });
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { pick(c.getAttribute('data-filter')); }); });
    pick('All');
  }

  // publications
  var pchips = Array.prototype.slice.call(document.querySelectorAll('button.chip[data-filter]'));
  if (pchips.length) {
    var on = pchips[0].getAttribute('style'), off = pchips[1].getAttribute('style');
    wire(pchips, on, off, Array.prototype.slice.call(document.querySelectorAll('article[data-kind]')),
      function (a) { return a.getAttribute('data-kind'); });
  }
  // blog
  var row = document.querySelector('.chip-row');
  if (row) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.post-card[data-cat]'));
    var cats = ['All'];
    cards.forEach(function (c) { var k = c.getAttribute('data-cat'); if (k && cats.indexOf(k) < 0) cats.push(k); });
    var bchips = cats.map(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-filter', k);
      b.textContent = label(k); row.appendChild(b); return b;
    });
    // series cards only show under "All"
    var series = Array.prototype.slice.call(document.querySelectorAll('.series-card'));
    wire(bchips, row.getAttribute('data-on'), row.getAttribute('data-off'), cards.concat(series),
      function (c) { return c.getAttribute('data-cat'); });
  }
})();

// blog-card thumbnails (inline SVGs, so they follow the theme colours)
document.querySelectorAll('[data-thumb]').forEach(function (el) {
  var t = document.querySelector('#thumb-defs template[data-key="' + el.getAttribute('data-thumb') + '"]');
  if (t) { el.innerHTML = t.innerHTML; el.style.height = ''; }
});

// phone menu toggle
(function () {
  var btn = document.getElementById('menu-toggle');
  if (!btn) return;
  var nav = btn.closest('.r-nav');
  function set(open) { nav.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); set(!nav.classList.contains('is-open')); });
  nav.querySelectorAll('.r-links > a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 640) set(false); });
})();

// Post footer: a contact line plus links to the previous (older) and next (newer) post.
// Order comes from the blog listing in /listings.json and titles from /search.json,
// both written by Quarto at render time, so new posts are picked up automatically.
(function () {
  var m = location.pathname.match(/^(\/blog\/posts\/[^\/]+\/)(index\.html)?$/);
  var main = document.getElementById('quarto-document-content');
  if (!m || !main) return;
  var here = m[1] + 'index.html';
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  var box = document.createElement('section');
  box.className = 'post-end';
  box.setAttribute('aria-label', 'More from this blog');
  box.innerHTML = '<div class="post-contact"><p class="h">Questions, corrections or ideas?</p>' +
    '<p>Email me at <a href="mailto:madschrhansen@proton.me">madschrhansen@proton.me</a>, ' +
    'or open an issue on <a href="https://github.com/madschrhansen/madschrhansen.github.io/issues" rel="noopener">GitHub</a>.</p></div>' +
    '<nav class="post-pn" aria-label="Previous and next post"></nav>';
  var appendix = document.getElementById('quarto-appendix');
  if (appendix && appendix.parentNode === main) main.insertBefore(box, appendix); else main.appendChild(box);
  var nav = box.querySelector('.post-pn');
  Promise.all([fetch('/listings.json').then(function (r) { return r.json(); }), fetch('/search.json').then(function (r) { return r.json(); })])
    .then(function (res) {
      var list = (res[0].filter(function (l) { return l.listing === '/blog/index.html'; })[0] || {}).items || [];
      var titles = {};
      res[1].forEach(function (d) { if (d.href.indexOf('#') < 0) titles['/' + d.href.replace(/^\//, '')] = d.title; });
      var i = list.indexOf(here); if (i < 0) return;
      function card(href, cls, label) {
        if (!href) return '<span class="' + cls + ' empty"></span>';
        return '<a class="' + cls + '" href="' + href.replace(/index\.html$/, '') + '"><span class="l">' + label + '</span><span class="t">' + esc(titles[href] || '') + '</span></a>';
      }
      nav.innerHTML = card(list[i + 1], 'prev', '← Previous post') + card(list[i - 1], 'next', 'Next post →');
    }).catch(function () {});
})();

// Plotly figures in posts: transparent background and site colours, so they follow
// light and dark mode. Colours baked in at render time are mapped to theme variables.
(function () {
  if (!document.querySelector('.js-plotly-plot, .plotly-graph-div')) return;
  var root = document.documentElement;
  var MAP = [
    [[30, 58, 138], '--post'], [[2, 132, 199], '--prior'], [[107, 114, 128], '--like'],
    [[154, 161, 174], '--muted'], [[36, 36, 36], '--body'], [[42, 63, 95], '--body'],
    [[237, 237, 237], '--rule'], [[217, 217, 217], '--rule'], [[229, 236, 246], '--rule'], [[0, 0, 0], '--ink'],
    // Paul Tol "muted" palette, with lighter variants in dark mode (see styles.css)
    [[51, 34, 136], '--tol-indigo'], [[204, 102, 119], '--tol-rose'], [[68, 170, 153], '--tol-teal'],
    [[221, 204, 119], '--tol-sand'], [[136, 204, 238], '--tol-cyan'], [[136, 34, 85], '--tol-wine']
  ];
  var BG = /^(paper_bgcolor|plot_bgcolor|bgcolor)$/;
  function v(name) { return getComputedStyle(root).getPropertyValue(name).trim(); }
  function rgb(s) {
    s = String(s).trim().toLowerCase();
    if (s === 'white') return [255, 255, 255, 1]; if (s === 'black') return [0, 0, 0, 1];
    var m = s.match(/^#([0-9a-f]{6})$/); if (m) { var n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255, 1]; }
    m = s.match(/^rgba?\(([^)]+)\)$/); if (m) { var p = m[1].split(',').map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    return null;
  }
  function hex2rgb(h) { var c = rgb(h); return c ? c.slice(0, 3) : [0, 0, 0]; }
  function mapColor(key, val) {
    if (typeof val !== 'string') return val;
    var c = rgb(val); if (!c) return val;
    if (BG.test(key) || (c[0] === 255 && c[1] === 255 && c[2] === 255)) return BG.test(key) ? 'rgba(0,0,0,0)' : v('--surface') || val;
    for (var i = 0; i < MAP.length; i++) {
      var t = MAP[i][0];
      if (Math.abs(t[0] - c[0]) + Math.abs(t[1] - c[1]) + Math.abs(t[2] - c[2]) < 12) {
        var r = hex2rgb(v(MAP[i][1])); return 'rgba(' + r.join(',') + ',' + c[3] + ')';
      }
    }
    return val;
  }
  function walk(o, key) {
    if (Array.isArray(o)) return o.map(function (x) { return walk(x, key); });
    if (o && typeof o === 'object') {
      var out = {}; for (var k in o) out[k] = /color$/i.test(k) ? (Array.isArray(o[k]) ? o[k].map(function (x) { return mapColor(k, x); }) : mapColor(k, o[k])) : walk(o[k], k);
      return out;
    }
    return o;
  }
  function apply(gd) {
    if (!window.Plotly || !gd.data) return;
    if (!gd._siteOrig) gd._siteOrig = { data: JSON.parse(JSON.stringify(gd.data)), layout: JSON.parse(JSON.stringify(gd.layout)) };
    var layout = walk(gd._siteOrig.layout);
    layout.paper_bgcolor = 'rgba(0,0,0,0)'; layout.plot_bgcolor = 'rgba(0,0,0,0)';
    layout.font = Object.assign({}, layout.font, { family: 'Inter, sans-serif', color: v('--body') });
    if (window.innerWidth < 600) {                        // phones: smaller text so multi-panel figures fit,
      layout.font.size = 10;                              // and no repeated axis titles under 3+ narrow panels
      var xs = Object.keys(layout).filter(function (k) { return /^xaxis\d*$/.test(k); });
      if (xs.length >= 3) xs.forEach(function (k) { layout[k] = Object.assign({}, layout[k], { title: { text: '' } }); });
    }
    (layout.shapes || []).forEach(function (sh) { if (sh.type === 'line') { sh.line = Object.assign({ width: 1.5 }, sh.line); sh.opacity = 1; sh.layer = 'above'; } });
    window.Plotly.react(gd, walk(gd._siteOrig.data), layout, { displayModeBar: false, responsive: true });
  }
  function all() { document.querySelectorAll('.js-plotly-plot').forEach(apply); }
  var tries = 0;
  (function wait() { if (window.Plotly && document.querySelector('.js-plotly-plot')) all(); else if (tries++ < 50) setTimeout(wait, 200); })();
  new MutationObserver(all).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();

// Posts: "Save as PDF" opens the browser's print dialog with a clean print layout.
// In dark mode the page switches to light for printing and back afterwards.
(function () {
  if (!/^\/blog\/posts\/[^\/]+\/(index\.html)?$/.test(location.pathname)) return;
  var meta = document.querySelector('#title-block-header .quarto-title-meta');
  if (!meta) return;
  var root = document.documentElement, prev = null;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'pdf-btn';
  b.innerHTML = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6"></path><rect x="3" y="9" width="18" height="8" rx="2"></rect><path d="M7 14h10v7H7z"></path></svg><span class="lbl">Save as PDF</span>';
  b.title = 'Save as PDF'; b.setAttribute('aria-label', 'Save as PDF');
  var acts = document.createElement('div'); acts.className = 'post-actions';
  acts.appendChild(b); meta.appendChild(acts);
  function plots(w) {
    if (!window.Plotly) return;
    document.querySelectorAll('.js-plotly-plot').forEach(function (gd) {
      window.Plotly.relayout(gd, w ? { width: w, autosize: false } : { width: null, autosize: true });
    });
  }
  function toLight() { prev = root.getAttribute('data-theme') || 'light'; if (prev === 'dark') root.setAttribute('data-theme', 'light'); plots(640); }
  function restore() { if (prev === 'dark') root.setAttribute('data-theme', 'dark'); prev = null; plots(0); }
  b.addEventListener('click', function () { toLight(); setTimeout(function () { window.print(); }, 500); });
  window.addEventListener('beforeprint', function () { if (prev === null) toLight(); });
  window.addEventListener('afterprint', restore);
})();

// Posts: hide or show all code cells with one toggle (remembered), and open single cells while hidden.
(function () {
  if (!/^\/blog\/posts\/[^\/]+\/(index\.html)?$/.test(location.pathname)) return;
  var acts = document.querySelector('#title-block-header .post-actions');
  var cells = document.querySelectorAll('#quarto-document-content .cell > .code-copy-outer-scaffold');
  if (!acts || !cells.length) return;
  var body = document.body, KEY = 'post-code';
  var icon = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"></path></svg>';
  var t = document.createElement('button');
  t.type = 'button'; t.className = 'pdf-btn code-btn';
  acts.insertBefore(t, acts.firstChild);
  cells.forEach(function (sc) {
    var c = document.createElement('button');
    c.type = 'button'; c.className = 'code-peek'; c.setAttribute('aria-expanded', 'false');
    c.innerHTML = icon + '<span>Show code</span>';
    c.addEventListener('click', function () {
      var open = sc.parentNode.classList.toggle('code-open');
      c.setAttribute('aria-expanded', open ? 'true' : 'false');
      c.lastChild.textContent = open ? 'Hide code' : 'Show code';
    });
    sc.parentNode.insertBefore(c, sc);
  });
  function set(hidden) {
    body.classList.toggle('code-hidden', hidden);
    t.setAttribute('aria-pressed', hidden ? 'true' : 'false');
    var lbl = hidden ? 'Show code' : 'Hide code';
    t.innerHTML = icon + '<span class="lbl">' + lbl + '</span>'; t.title = lbl; t.setAttribute('aria-label', lbl);
    document.querySelectorAll('.cell.code-open').forEach(function (c) { c.classList.remove('code-open'); });
    document.querySelectorAll('.code-peek').forEach(function (c) { c.setAttribute('aria-expanded', 'false'); c.lastChild.textContent = 'Show code'; });
    try { localStorage.setItem(KEY, hidden ? 'hidden' : 'shown'); } catch (e) {}
  }
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  set(saved === 'hidden');
  t.addEventListener('click', function () { set(!body.classList.contains('code-hidden')); });
})();

// Posts: display equations wider than the text column are scaled down (to at most 80%) so they fit;
// anything still too wide scrolls sideways inside its own box (see styles.css).
(function () {
  if (!/^\/blog\/posts\//.test(location.pathname)) return;
  var MIN = 0.8;
  function fit() {
    document.querySelectorAll('#quarto-document-content .katex-display > .katex').forEach(function (k) {
      var box = k.parentNode;
      k.style.fontSize = '';
      var avail = box.clientWidth, need = k.scrollWidth;
      if (!avail || need <= avail) return;
      var s = Math.max(MIN, (avail - 2) / need);
      k.style.fontSize = (1.21 * s).toFixed(3) + 'em';
    });
  }
  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(fit, 120); }
  var tries = 0;
  (function wait() { if (document.querySelector('.katex-display')) fit(); if (tries++ < 20) setTimeout(wait, 250); })();
  window.addEventListener('load', fit);
  window.addEventListener('resize', soon);
  window.addEventListener('beforeprint', fit);
  window.addEventListener('afterprint', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();

// Posts: reading time in the title block (prose and math count, code and outputs do not)
(function () {
  if (!/^\/blog\/posts\/[^\/]+\/(index\.html)?$/.test(location.pathname)) return;
  var meta = document.querySelector('#title-block-header .quarto-title-meta');
  var main = document.querySelector('#quarto-document-content');
  if (!meta || !main) return;
  var copy = main.cloneNode(true);
  copy.querySelectorAll('#title-block-header, #quarto-appendix, pre, .cell-output, .cell-output-display, table, .series-nav, .post-end, .katex-mathml, script, style, .code-peek').forEach(function (n) { n.remove(); });
  var words = (copy.textContent.match(/\S+/g) || []).length;
  var codeLines = main.querySelectorAll('.cell-code code > span').length;
  var min = Math.max(1, Math.round(words / 220 + codeLines / 40));
  var item = document.createElement('div');
  item.innerHTML = '<div class="quarto-title-meta-heading">Reading time</div><div class="quarto-title-meta-contents"><p class="reading-time">' + min + ' min</p></div>';
  var acts = meta.querySelector('.post-actions');
  meta.insertBefore(item, acts || null);
})();

// Series posts: point to the next part at the end of the post
(function () {
  var nav = document.querySelector('#quarto-document-content .series-nav');
  var main = document.querySelector('#quarto-document-content');
  if (!nav || !main) return;
  var items = [].slice.call(nav.querySelectorAll('li'));
  var i = items.findIndex(function (li) { return li.classList.contains('current'); });
  if (i < 0) return;
  var nxt = items[i + 1];
  var box = document.createElement('div');
  box.className = 'series-next';
  var series = nav.querySelector('.sn-head a');
  var seriesLink = series ? '<a href="' + series.getAttribute('href') + '">' + series.textContent + '</a>' : 'the series';
  if (!nxt) {
    box.innerHTML = '<span class="k">End of the series</span>That was the last part of ' + seriesLink + '.';
  } else {
    var t = nxt.querySelector('.t'), a = nxt.querySelector('a');
    var n = nxt.querySelector('.n').textContent.replace(/^0/, '');
    box.innerHTML = a
      ? '<span class="k">Next in the series · Part ' + n + '</span><a href="' + a.getAttribute('href') + '">' + a.textContent + '</a>'
      : '<span class="k">Next in the series · Part ' + n + '</span>' + t.textContent + ' is coming soon. Follow along on ' + seriesLink + '.';
  }
  var ref = main.querySelector(':scope > .post-end') || document.getElementById('quarto-appendix');
  if (ref && ref.parentNode === main) main.insertBefore(box, ref); else main.appendChild(box);
})();

// Site search: header button or Ctrl/Cmd K or "/". Uses the search.json index Quarto writes.
(function () {
  var btn = document.getElementById('search-toggle');
  if (!btn) return;
  var da = location.pathname.indexOf('/da/') === 0;
  var L = da ? { ph: 'Søg i indlæg og sider', none: 'Ingen resultater for', open: 'åbn', move: 'vælg', close: 'luk', label: 'Søg' }
             : { ph: 'Search posts and pages', none: 'No results for', open: 'open', move: 'select', close: 'close', label: 'Search' };
  btn.setAttribute('aria-label', L.label);
  var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  btn.title = L.label + ' (' + (mac ? '⌘' : 'Ctrl ') + 'K)';
  var wrap = document.createElement('div');
  wrap.className = 'site-search'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', L.label);
  wrap.innerHTML = '<div class="ss-panel"><div class="ss-bar"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>' +
    '<input type="search" autocomplete="off" spellcheck="false" aria-label="' + L.label + '" placeholder="' + L.ph + '"><kbd>Esc</kbd></div>' +
    '<ul class="ss-results" role="listbox"></ul>' +
    '<div class="ss-foot"><span><kbd>↵</kbd> ' + L.open + '</span><span><kbd>↑</kbd> <kbd>↓</kbd> ' + L.move + '</span><span><kbd>Esc</kbd> ' + L.close + '</span></div></div>';
  document.body.appendChild(wrap);
  var input = wrap.querySelector('input'), list = wrap.querySelector('.ss-results');
  var docs = null, active = 0, lastFocus = null;
  var extra = [
    { href: '/about.html', title: 'About', section: '', text: 'Mads Christian Hansen applied statistician Maersk Nordea University of Copenhagen PhD statistics Oxford career education' },
    { href: '/publications.html', title: 'Publications', section: '', text: 'Papers theses projects Markov chains stochastic reaction networks quasi-stationary distributions Advances in Applied Probability' },
    { href: '/blog/', title: 'Blog', section: '', text: 'All posts Bayesian data analysis series Bayesian forecasting from scratch' },
    { href: '/assets/cv.pdf', title: 'CV (PDF)', section: '', text: 'Curriculum vitae resume experience education publications skills' }
  ];
  var extraDa = [
    { href: '/da/about.html', title: 'Om mig', section: '', text: 'Mads Christian Hansen anvendt statistiker Maersk Nordea Københavns Universitet ph.d. statistik Oxford karriere uddannelse' },
    { href: '/da/publications.html', title: 'Publikationer', section: '', text: 'Artikler specialer projekter Markovkæder stokastiske reaktionsnetværk kvasistationære fordelinger' },
    { href: '/da/blog/', title: 'Blog', section: '', text: 'Alle indlæg Bayesiansk dataanalyse serie forecasting' },
    { href: '/assets/cv.pdf', title: 'CV (PDF)', section: '', text: 'Curriculum vitae erfaring uddannelse publikationer kompetencer' }
  ];
  function clean(t) {
    return (t || '').replace(/^Mads Chr\. Hansen\s+Home\s+About\s+Publications\s+Blog\s+CV\s+DA\s*/, '')
      .replace(/\\(mathrm|mathcal|mathbf|operatorname|text)\{([^}]*)\}/g, '$2')   // TeX in the index: keep the letters
      .replace(/\\(qquad|quad|big|Big|left|right|,|;|!)/g, ' ').replace(/\\/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  function load() {
    if (docs) return Promise.resolve(docs);
    return fetch('/search.json').then(function (r) { return r.json(); }).then(function (d) {
      var titles = {};
      d.forEach(function (x) { titles[x.href.split('#')[0]] = x.title; });
      docs = d.filter(function (x) { var isDaDoc = x.href.indexOf('da/') === 0; return da ? (isDaDoc || x.href.indexOf('blog/') === 0) : !isDaDoc; })
        .map(function (x) { return { href: '/' + x.href.replace(/^\//, ''), title: titles[x.href.split('#')[0]] || x.title, section: x.section || '', text: clean(x.text) }; })
        .filter(function (x) { return x.section || x.text.length > 20; })
        .concat(da ? extraDa : extra);
      return docs;
    });
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hl(s, terms) {
    var out = esc(s);
    terms.forEach(function (t) { if (t.length > 1) out = out.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>'); });
    return out;
  }
  function snippet(text, terms) {
    var low = text.toLowerCase(), i = -1;
    terms.some(function (t) { i = low.indexOf(t); return i >= 0; });
    if (i < 0) return text.slice(0, 160);
    var a = Math.max(0, i - 50);
    return (a > 0 ? '… ' : '') + text.slice(a, a + 170);
  }
  function search(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { list.innerHTML = ''; return; }
    var best = {};
    docs.forEach(function (d) {
      var t = d.title.toLowerCase(), s = d.section.toLowerCase(), x = d.text.toLowerCase(), score = 0;
      var all = terms.every(function (w) {
        var hit = 0;
        if (t.indexOf(w) >= 0) hit += 6;
        if (s.indexOf(w) >= 0) hit += 3;
        if (x.indexOf(w) >= 0) hit += 1 + Math.min(2, x.split(w).length - 2) * 0.3;
        score += hit; return hit > 0;
      });
      if (!all) return;
      var page = d.href.split('#')[0];
      if (!best[page] || best[page].score < score) best[page] = { d: d, score: score };
    });
    var res = Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 8);
    if (!res.length) { list.innerHTML = '<li class="ss-empty">' + L.none + ' “' + esc(q) + '”</li>'; return; }
    list.innerHTML = res.map(function (r, i) {
      var d = r.d;
      return '<li><a role="option" href="' + d.href + '"' + (i === 0 ? ' class="is-active"' : '') + '><span class="t">' + hl(d.title, terms) + '</span>' +
        (d.section ? '<span class="s">' + hl(d.section, terms) + '</span>' : '') + '<span class="x">' + hl(snippet(d.text, terms), terms) + '</span></a></li>';
    }).join('');
    active = 0;
  }
  function setActive(i) {
    var a = list.querySelectorAll('a'); if (!a.length) return;
    active = (i + a.length) % a.length;
    a.forEach(function (el, j) { el.classList.toggle('is-active', j === active); });
    a[active].scrollIntoView({ block: 'nearest' });
  }
  function open() {
    lastFocus = document.activeElement;
    wrap.classList.add('is-open'); document.documentElement.style.overflow = 'hidden';
    input.value = ''; list.innerHTML = '';
    load().then(function () { if (input.value) search(input.value); });
    setTimeout(function () { input.focus(); }, 10);
  }
  function close() { wrap.classList.remove('is-open'); document.documentElement.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  btn.addEventListener('click', open);
  wrap.addEventListener('mousedown', function (e) { if (e.target === wrap) close(); });
  input.addEventListener('input', function () { if (docs) search(input.value); else load().then(function () { search(input.value); }); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { var a = list.querySelectorAll('a')[active]; if (a) { e.preventDefault(); location.href = a.href; } }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && wrap.classList.contains('is-open')) { close(); return; }
    var typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') || (document.activeElement || {}).isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); wrap.classList.contains('is-open') ? close() : open(); }
    else if (e.key === '/' && !typing && !wrap.classList.contains('is-open')) { e.preventDefault(); open(); }
  });
})();

// Posts: "Notebook" menu with Open in Colab and a download of the post as a Jupyter notebook
// (built by tools/make_notebooks.py into /assets/notebooks/<slug>.ipynb).
(function () {
  var m = location.pathname.match(/^\/blog\/posts\/([^\/]+)\/(index\.html)?$/);
  var acts = document.querySelector('#title-block-header .post-actions');
  if (!m || !acts) return;
  var slug = m[1], file = '/assets/notebooks/' + slug + '.ipynb';
  var colab = 'https://colab.research.google.com/github/madschrhansen/madschrhansen.github.io/blob/main/assets/notebooks/' + slug + '.ipynb';
  fetch(file, { method: 'HEAD' }).then(function (r) {
    if (!r.ok) return;
    var box = document.createElement('div'); box.className = 'nb-menu';
    box.innerHTML = '<button type="button" class="pdf-btn nb-btn" aria-haspopup="true" aria-expanded="false" title="Notebook: open in Colab or download" aria-label="Notebook">' +
      '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l3 3v15H6z"></path><path d="M9 12l2 2-2 2M13 16h2"></path></svg><span class="lbl">Notebook</span>' +
      '</button>' +
      '<div class="nb-pop" role="menu">' +
      '<a role="menuitem" href="' + colab + '" target="_blank" rel="noopener"><span class="t">Open in Colab</span><span class="s">Run it in your browser, nothing to install</span></a>' +
      '<a role="menuitem" href="' + file + '" download="' + slug + '.ipynb"><span class="t">Download .ipynb</span><span class="s">For Jupyter or VS Code on your own machine</span></a></div>';
    acts.insertBefore(box, acts.querySelector('.pdf-btn:not(.code-btn)'));
    var b = box.querySelector('button');
    function set(open) { box.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    b.addEventListener('click', function (e) { e.stopPropagation(); set(!box.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  });
})();

// Posts: a ".plot-caption" right after a plot cell becomes the plot's caption inside its card,
// and its text becomes the plot's accessible name for screen readers.
(function () {
  document.querySelectorAll('#quarto-document-content .plot-caption').forEach(function (cap) {
    var cell = cap.previousElementSibling;
    while (cell && !cell.classList.contains('cell')) cell = cell.previousElementSibling;
    var cards = cell ? Array.prototype.filter.call(cell.querySelectorAll('.cell-output-display:has(.plotly-graph-div, .js-plotly-plot, .az-fig)'), function (c) { return !c.querySelector('.plot-cap'); }) : [];
    var card = cards[0];
    var text = cap.textContent.trim();
    if (!card) return;
    var fc = document.createElement('p'); fc.className = 'plot-cap'; fc.textContent = text;
    fc.id = 'plotcap-' + Math.random().toString(36).slice(2, 8);
    card.appendChild(fc); cap.remove();
    var gd = card.querySelector('.plotly-graph-div');
    if (gd) { gd.setAttribute('role', 'img'); gd.setAttribute('aria-label', text); gd.setAttribute('aria-describedby', fc.id); }
  });
})();

// Posts: Quarto's citation appendix as one compact row. Copy buttons for BibTeX and plain text,
// the full citation folds out on demand (and always prints).
(function () {
  var c = document.getElementById('quarto-citation');
  if (!c) return;
  var h = c.querySelector('h2'), pre = c.querySelector('.quarto-appendix-bibtex'), txt = c.querySelector('.quarto-appendix-citeas');
  if (!pre || !txt) return;
  var bib = pre.querySelector('code').textContent.trim(), plain = txt.textContent.replace(/\s+/g, ' ').trim();
  c.querySelectorAll('.quarto-appendix-secondary-label').forEach(function (l) {
    l.textContent = /BibTeX/i.test(l.textContent) ? 'BibTeX' : 'As text';
  });
  var body = h.nextElementSibling; body.classList.add('cite-body');
  var bar = document.createElement('div'); bar.className = 'cite-bar';
  var copyIcon = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>';
  bar.innerHTML = '<span class="cite-title">Cite this post</span><span class="cite-actions">' +
    '<button type="button" class="cite-btn" data-copy="bib">' + copyIcon + '<span>Copy BibTeX</span></button>' +
    '<button type="button" class="cite-btn" data-copy="txt">' + copyIcon + '<span>Copy text</span></button>' +
    '<button type="button" class="cite-btn cite-more" aria-expanded="false"><span>Show</span><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg></button></span>';
  h.replaceWith(bar);
  bar.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy') === 'bib' ? bib : plain, label = b.querySelector('span'), was = label.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { label.textContent = 'Copied'; }, function () { label.textContent = 'Copy failed'; })
        .then(function () { setTimeout(function () { label.textContent = was; }, 1600); });
    });
  });
  var more = bar.querySelector('.cite-more');
  more.addEventListener('click', function () {
    var open = c.classList.toggle('is-open');
    more.setAttribute('aria-expanded', open ? 'true' : 'false');
    more.querySelector('span').textContent = open ? 'Hide' : 'Show';
  });
})();

// Wrap markdown tables so they scroll on narrow screens
(function () {
  document.querySelectorAll('#quarto-document-content table').forEach(function (t) {
    if (t.closest('.cell-output-display, .md-table-wrap')) return;
    var w = document.createElement('div'); w.className = 'md-table-wrap';
    t.parentNode.insertBefore(w, t); w.appendChild(t);
  });
})();

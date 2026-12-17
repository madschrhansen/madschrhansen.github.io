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
    [[237, 237, 237], '--rule'], [[217, 217, 217], '--rule'], [[229, 236, 246], '--rule'], [[0, 0, 0], '--ink']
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
  b.innerHTML = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"></path></svg>Save as PDF';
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
    t.innerHTML = icon + (hidden ? 'Show code' : 'Hide code');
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
  copy.querySelectorAll('#title-block-header, pre, .cell-output, .cell-output-display, table, .series-nav, .post-end, .katex-mathml, script, style, .code-peek').forEach(function (n) { n.remove(); });
  var words = (copy.textContent.match(/\S+/g) || []).length;
  var codeLines = main.querySelectorAll('.cell-code code > span').length;
  var min = Math.max(1, Math.round(words / 220 + codeLines / 40));
  var item = document.createElement('div');
  item.innerHTML = '<div class="quarto-title-meta-heading">Reading time</div><div class="quarto-title-meta-contents"><p>' + min + ' min</p></div>';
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

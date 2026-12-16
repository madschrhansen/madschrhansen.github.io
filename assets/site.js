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

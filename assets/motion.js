// Page motion: the live Bayesian update on the home page and the statement
// whose words light up as it scrolls into view. Both rest under reduced motion.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---- live update: a Normal mean with known sd 1, prior N(0, 2^2) ----
  var demo = document.querySelector('[data-demo]');
  if (demo) {
    var DATA = [2.3,2.6,2.03,1.41,1.85,1.31,2.36,3.64,1.81,1.68,2.79,2.66,2.41,1.37,2.27,3.0,0.96,1.84,0.4,1.01,
                0.46,2.06,1.03,2.57,2.46,2.11,-0.22,1.76,2.25,2.41,0.77,1.82,1.32,1.49,3.36,1.49,2.27,3.18,1.72,2.19];
    var N = DATA.length, XMIN = -2, XMAX = 5, W = 600, BASE = 300, H = 280, YMAX = 2.6;
    var svg = demo.querySelector('svg'), ns = 'http://www.w3.org/2000/svg';
    var post = demo.querySelector('[data-post]'), fill = demo.querySelector('[data-fill]');
    var prior = demo.querySelector('[data-prior]'), dots = demo.querySelector('[data-dots]');
    var ghosts = Array.prototype.slice.call(demo.querySelectorAll('[data-ghost]'));
    var outN = demo.querySelector('[data-n]'), outM = demo.querySelector('[data-mean]'), outI = demo.querySelector('[data-ci]');
    var sums = [0]; DATA.forEach(function (v, i) { sums.push(sums[i] + v); });

    function params(n) { // n may be fractional while a step eases in
      var lo = Math.floor(n), f = n - lo, s = sums[lo] + (lo < N ? f * DATA[lo] : 0);
      var prec = 0.25 + n; return { m: s / prec, sd: Math.sqrt(1 / prec) };
    }
    function path(p) {
      var d = '';
      for (var i = 0; i <= 150; i++) {
        var x = XMIN + (XMAX - XMIN) * i / 150, y = Math.exp(-0.5 * Math.pow((x - p.m) / p.sd, 2)) / (p.sd * 2.5066);
        d += (i ? ' L' : 'M') + (i * W / 150).toFixed(1) + ',' + (BASE - Math.min(y, YMAX) / YMAX * H).toFixed(1);
      }
      return d;
    }
    function xOf(v) { return ((v - XMIN) / (XMAX - XMIN) * W).toFixed(1); }
    prior.setAttribute('d', path(params(0)));

    var shown = 0;
    function draw(n) {
      var p = params(n), d = path(p);
      post.setAttribute('d', d); fill.setAttribute('d', d + ' L' + W + ',' + BASE + ' L0,' + BASE + ' Z');
      ghosts.forEach(function (g, k) { var m = n - (k + 1) * 2; g.setAttribute('d', m >= 0 ? path(params(m)) : ''); });
      if (outN) {
        var k = Math.round(n), q = params(k);
        outN.textContent = k;
        outM.textContent = q.m.toFixed(2);
        outI.textContent = (q.m - 1.96 * q.sd).toFixed(2) + '–' + (q.m + 1.96 * q.sd).toFixed(2);
      }
    }
    function setDots(k, animateLast) {
      while (dots.childNodes.length > k) dots.removeChild(dots.lastChild);
      for (var i = dots.childNodes.length; i < k; i++) {
        var c = document.createElementNS(ns, 'circle');
        c.setAttribute('cx', xOf(DATA[i])); c.setAttribute('cy', '318');
        if (animateLast && i === k - 1) c.setAttribute('class', 'r-drop');
        dots.appendChild(c);
      }
      sizeDots();
    }
    // keep dots the same on-screen size as the hero sampler (2.1px samples,
    // 5px for the newest), whatever width the SVG is drawn at
    function sizeDots() {
      var w = svg.getBoundingClientRect().width, u = w ? 600 / w : 1, n = dots.childNodes.length;
      Array.prototype.forEach.call(dots.childNodes, function (c, i) {
        var last = i === n - 1;
        c.setAttribute('r', ((last ? 5 : 2.1) * u).toFixed(2));
        c.setAttribute('fill-opacity', last ? '1' : '0.6');
        c.style.fill = last ? 'var(--post)' : '';
      });
    }
    window.addEventListener('resize', sizeDots);
    var timer = null, raf = null, visible = true;
    function stepTo(k) {
      var from = shown, t0 = performance.now();
      setDots(k, true);
      cancelAnimationFrame(raf);
      (function tick(t) {
        var u = Math.min(1, (t - t0) / 380), e = 1 - Math.pow(1 - u, 3);
        draw(from + (k - from) * e);
        if (u < 1) raf = requestAnimationFrame(tick); else shown = k;
      })(t0);
    }
    var hold = 0;
    function next() {
      if (!visible || document.hidden) return;
      if (shown >= N) { if (++hold > 7) { hold = 0; shown = 0; setDots(0); draw(0); } return; }
      stepTo(shown + 1);
    }
    function start() {
      clearInterval(timer); cancelAnimationFrame(raf);
      if (reduce.matches) { shown = N; setDots(N, false); draw(N); return; }
      shown = 0; hold = 0; setDots(0); draw(0);
      timer = setInterval(next, 420);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(svg);
    var replay = demo.querySelector('[data-replay]');
    if (replay) replay.addEventListener('click', start);
    if (reduce.addEventListener) reduce.addEventListener('change', start);
    start();
  }

  // ---- statement: words light up as the section passes the middle of the screen ----
  var st = document.querySelector('[data-words]');
  if (st && !reduce.matches) {
    var words = [];
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = t; words.push(s); frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(st);
    st.classList.add('is-armed');
    var onScroll = function () {
      var r = st.getBoundingClientRect(), vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (vh * 0.5 + r.height * 0.5);
      var k = Math.max(0, Math.min(words.length, Math.round(p * words.length)));
      words.forEach(function (w, i) { w.classList.toggle('on', i < k); });
    };
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); onScroll();
  }
})();

// Hero: Hamiltonian Monte Carlo exploring a curved posterior. Each sweep is
// one leapfrog trajectory; where it lands becomes a sample, and the samples
// slowly fill in the shape of the distribution. Purely visual: no text.
(function () {
  var box = document.querySelector('[data-hmc]');
  if (!box) return;
  var cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // target: x ~ N(0, SX^2), y | x ~ N(C - A x^2, S^2)  (an arch)
  var SX = 1.25, A = 0.55, C = 1.6, S = 0.42;
  var X0 = -3.4, X1 = 3.4, Y0 = -3.0, Y1 = 2.6;
  var W = 0, H = 0, dpr = 1;
  function grad(x, y) { var r = (y - C + A * x * x) / (S * S); return [-x / (SX * SX) - r * 2 * A * x, -r]; }
  function logp(x, y) { var r = y - C + A * x * x; return -x * x / (2 * SX * SX) - r * r / (2 * S * S); }
  function px(x) { return (x - X0) / (X1 - X0) * W; }
  function py(y) { return (Y1 - y) / (Y1 - Y0) * H; }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function norm() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); }

  var col = {};
  function colours() {
    var s = getComputedStyle(document.documentElement);
    col.post = s.getPropertyValue('--post').trim() || '#1E3A8A';
    col.prior = s.getPropertyValue('--prior').trim() || '#0284C7';
    col.ink = s.getPropertyValue('--ink').trim() || '#0F172A';
    col.line = s.getPropertyValue('--line').trim() || '#CBD5E1';
  }
  new MutationObserver(function () { colours(); if (!running) frame(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  function resize() {
    var r = box.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // contour levels of the target (closed-form for this density)
  var LEVELS = [0.5, 1.3, 2.4, 3.8];
  function contours() {
    ctx.lineWidth = 1;
    LEVELS.forEach(function (k, li) {
      var xm = SX * Math.sqrt(2 * k), up = [], dn = [];
      for (var i = 0; i <= 120; i++) {
        var x = -xm + 2 * xm * i / 120, q = 2 * (k - x * x / (2 * SX * SX)); if (q < 0) q = 0;
        var d = S * Math.sqrt(q), m = C - A * x * x; up.push([x, m + d]); dn.push([x, m - d]);
      }
      ctx.beginPath();
      up.forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); });
      for (var j = dn.length - 1; j >= 0; j--) ctx.lineTo(px(dn[j][0]), py(dn[j][1]));
      ctx.closePath();
      ctx.globalAlpha = 0.55 - li * 0.1; ctx.strokeStyle = col.prior; ctx.setLineDash(li ? [3, 5] : []); ctx.stroke();
    });
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }

  var MAX = 420, samples = [], trails = [], cur = null, q = [0, C];
  function newTrajectory() {
    var p = [norm(), norm()], L = 18 + Math.floor(rnd() * 22), eps = 0.07;
    cur = { pts: [q.slice()], q: q.slice(), p: p, L: L, eps: eps, h0: logp(q[0], q[1]) - (p[0] * p[0] + p[1] * p[1]) / 2 };
  }
  function leap(t) {
    var g = grad(t.q[0], t.q[1]);
    t.p[0] += t.eps / 2 * g[0]; t.p[1] += t.eps / 2 * g[1];
    t.q[0] += t.eps * t.p[0]; t.q[1] += t.eps * t.p[1];
    g = grad(t.q[0], t.q[1]);
    t.p[0] += t.eps / 2 * g[0]; t.p[1] += t.eps / 2 * g[1];
    t.pts.push(t.q.slice());
  }
  function finish(t) {
    var h1 = logp(t.q[0], t.q[1]) - (t.p[0] * t.p[0] + t.p[1] * t.p[1]) / 2;
    if (Math.log(rnd() || 1e-9) < h1 - t.h0) q = t.q.slice();
    samples.push([q[0], q[1], performance.now()]); if (samples.length > MAX) samples.shift();
    trails.unshift(t.pts); if (trails.length > 4) trails.pop();
  }

  function path(pts, n) {
    ctx.beginPath();
    for (var i = 0; i < n; i++) ctx[i ? 'lineTo' : 'moveTo'](px(pts[i][0]), py(pts[i][1]));
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    contours();
    var now = performance.now(), n = samples.length;
    ctx.fillStyle = col.ink;
    samples.forEach(function (s, i) {
      var age = Math.min(1, (now - s[2]) / 500), fade = n > MAX * 0.8 ? 0.25 + 0.75 * i / n : 1;
      ctx.globalAlpha = 0.6 * fade; ctx.beginPath(); ctx.arc(px(s[0]), py(s[1]), 2.1 + 2.4 * (1 - age), 0, 6.2832); ctx.fill();
    });
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col.post;
    trails.forEach(function (pts, k) { ctx.globalAlpha = 0.28 - k * 0.06; ctx.lineWidth = 1.5; path(pts, pts.length); ctx.stroke(); });
    if (cur) {
      ctx.globalAlpha = 1; ctx.lineWidth = 2.5; path(cur.pts, cur.pts.length); ctx.stroke();
      var h = cur.pts[cur.pts.length - 1];
      ctx.fillStyle = col.post; ctx.beginPath(); ctx.arc(px(h[0]), py(h[1]), 5, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(px(h[0]), py(h[1]), 12, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  var running = false, visible = true, raf = 0;
  function tick() {
    raf = 0; if (!running) return;
    if (visible && !document.hidden) {
      var speed = samples.length < 8 ? 1 : samples.length < 40 ? 3 : 5;
      for (var s = 0; s < speed; s++) {
        if (!cur) newTrajectory();
        leap(cur);
        if (cur.pts.length > cur.L) { finish(cur); cur = null; }
      }
      frame();
    }
    raf = requestAnimationFrame(tick);
  }
  function start() {
    colours(); resize();
    if (raf) cancelAnimationFrame(raf);
    if (reduce.matches) { // settled state: a full set of samples, no motion
      running = false; samples = []; trails = []; cur = null;
      for (var i = 0; i < 300; i++) { newTrajectory(); while (cur.pts.length <= cur.L) leap(cur); finish(cur); }
      samples.forEach(function (s) { s[2] = -1e9; }); trails = []; cur = null; frame(); return;
    }
    running = true; raf = requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(box);
  window.addEventListener('resize', function () { resize(); frame(); });
  if (reduce.addEventListener) reduce.addEventListener('change', start);
  start();
})();

// Series section: a forecast fan. The history is drawn once; simulated future
// paths then leave the forecast origin one at a time and settle into a band.
// Same line weights as the hero sampler; no text.
(function () {
  var box = document.querySelector('[data-fan]');
  if (!box) return;
  var cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function norm() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); }
  var NH = 48, NF = 30, PER = 12, AMP = 1.0, DR = 0.05, SL = 0.1, SO = 0.15;
  function season(t) { return AMP * Math.sin(6.2831853 * t / PER); }
  var hist = [], lvl = 0;
  for (var t = 0; t < NH; t++) { lvl += DR + SL * norm(); hist.push(lvl + season(t) + SO * norm()); }
  var last = lvl;
  function path() {
    var p = [hist[NH - 1]], l = last;
    for (var h = 1; h <= NF; h++) { l += DR + SL * norm(); p.push(l + season(NH - 1 + h) + SO * norm()); }
    return p;
  }
  var W = 0, H = 0, PAD = 10;
  function px(i) { return i / (NH + NF - 1) * W; }
  function py(v) { return PAD + (hi - v) / (hi - lo) * (H - 2 * PAD); }
  var col = {};
  function colours() { var s = getComputedStyle(document.documentElement);
    col.post = s.getPropertyValue('--post').trim() || '#1E3A8A'; col.prior = s.getPropertyValue('--prior').trim() || '#0284C7';
    col.ink = s.getPropertyValue('--ink').trim() || '#0F172A'; col.line = s.getPropertyValue('--line').trim() || '#CBD5E1'; }
  function resize() { var r = box.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); }
  // 50% and 90% bands of the forecast, from the model itself
  function band(z) {
    var up = [], dn = [];
    for (var h = 0; h <= NF; h++) { var m = last + DR * h + season(NH - 1 + h), s = Math.sqrt(SL * SL * h + (h ? SO * SO : 0)); up.push(m + z * s); dn.push(m - z * s); }
    return [up, dn];
  }
  var B50 = band(0.674), B90 = band(1.645), B99 = band(2.8);
  var lo = Infinity, hi = -Infinity;
  hist.concat(B99[0], B99[1]).forEach(function (v) { lo = Math.min(lo, v); hi = Math.max(hi, v); });
  function line(pts, off, n) { ctx.beginPath(); for (var i = 0; i < n; i++) ctx[i ? 'lineTo' : 'moveTo'](px(off + i), py(pts[i])); }
  var MAX = 70, done = [], cur = null, k = 0, bandA = 0;
  function frame() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1; ctx.strokeStyle = col.line; ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(0, H - 0.5); ctx.lineTo(W, H - 0.5); ctx.stroke();
    ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(px(NH - 1), 0); ctx.lineTo(px(NH - 1), H); ctx.stroke(); ctx.setLineDash([]);
    [[B90, 0.10], [B50, 0.14]].forEach(function (b) {
      ctx.globalAlpha = b[1] * bandA; ctx.fillStyle = col.post; ctx.beginPath();
      b[0][0].forEach(function (v, h) { ctx[h ? 'lineTo' : 'moveTo'](px(NH - 1 + h), py(v)); });
      for (var h = NF; h >= 0; h--) ctx.lineTo(px(NH - 1 + h), py(b[0][1][h])); ctx.closePath(); ctx.fill();
    });
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = col.post;
    var n = done.length;
    done.forEach(function (p, i) { ctx.globalAlpha = 0.16 * (n > MAX * 0.8 ? 0.3 + 0.7 * i / n : 1); ctx.lineWidth = 1.5; line(p, NH - 1, p.length); ctx.stroke(); });
    if (cur) { ctx.globalAlpha = 1; ctx.lineWidth = 2.5; line(cur, NH - 1, k); ctx.stroke();
      var e = cur[k - 1]; ctx.fillStyle = col.post; ctx.beginPath(); ctx.arc(px(NH - 2 + k), py(e), 5, 0, 6.2832); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.strokeStyle = col.ink; ctx.lineWidth = 2.5; line(hist, 0, NH); ctx.stroke();
    ctx.fillStyle = col.ink; ctx.beginPath(); ctx.arc(px(NH - 1), py(hist[NH - 1]), 5, 0, 6.2832); ctx.fill();
  }
  var running = false, visible = false, raf = 0;
  function tick() {
    raf = 0; if (!running) return;
    if (visible && !document.hidden) {
      if (!cur) { cur = path(); k = 1; }
      k += done.length < 6 ? 1 : 3;
      if (k > cur.length) { k = cur.length; done.push(cur); if (done.length > MAX) done.shift(); cur = null; }
      bandA = Math.min(1, done.length / 25);
      frame();
    }
    raf = requestAnimationFrame(tick);
  }
  function start() {
    colours(); resize(); if (raf) cancelAnimationFrame(raf);
    if (reduce.matches) { running = false; done = []; for (var i = 0; i < 50; i++) done.push(path()); cur = null; bandA = 1; frame(); return; }
    running = true; raf = requestAnimationFrame(tick);
  }
  new MutationObserver(function () { colours(); frame(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(box); else visible = true;
  window.addEventListener('resize', function () { resize(); frame(); });
  if (reduce.addEventListener) reduce.addEventListener('change', start);
  start(); frame();
})();

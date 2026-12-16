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
        c.setAttribute('cx', xOf(DATA[i])); c.setAttribute('cy', '318'); c.setAttribute('r', '4.5');
        if (animateLast && i === k - 1) c.setAttribute('class', 'r-drop');
        dots.appendChild(c);
      }
      Array.prototype.forEach.call(dots.childNodes, function (c, i) { c.setAttribute('fill-opacity', i === k - 1 ? '1' : '0.35'); });
    }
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

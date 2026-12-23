/* The signs and the name (2026-12-23), for the picture on /weaver/ (weaver.css). The three neon signs in the
   picture and the name above it are the same light: the name breaks into pixels and falls back into the
   signs, which stand whole and lit for a moment; then they decay, lower halves first, and the pixels climb
   and set as the name again: fish → LUKE, teacup → CHRIS, flower → INGER. The lower halves are left
   drained, as they are in the picture, and the lit tubes keep a few gaps.
   First run about 2 s after load, then every 20–30 s, and on Shuffle. The heading itself stays in the page
   (only its opacity changes), so search, copy and screen readers never lose it. Off for reduced motion;
   waits while the tab is hidden or the header is out of view.
   S = points on each sign, [x, y, lit in the picture?], in the picture's own 1536×1024 pixels.
   window.wvName(t) draws one moment and stops the clock: 0 = signs whole, 1 = name set. */
(function () {
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var mast = document.querySelector('.mast-weaver'), h1 = mast && mast.querySelector('.wordmark'), pic = mast && mast.querySelector('.mast-art img');
  if (!pic) return;
  var S = [[[91,110,0],[212,110,1],[98,86,1],[164,68,1],[188,102,1],[206,92,1],[58,68,1],[57,81,1],[55,136,0],[212,100,1],[81,83,1],[182,133,0],[159,135,0],[179,98,1],[103,82,1],[135,68,1],[82,121,0],[212,105,1],[83,86,1],[110,121,0],[207,119,0],[188,77,1],[117,124,0],[114,75,1],[216,111,1],[199,85,1],[140,133,0],[77,126,0],[140,67,1],[90,91,1],[55,132,0],[204,122,0],[129,130,0],[104,117,0],[176,71,1],[74,76,1],[60,136,0],[60,111,1],[86,89,1],[153,66,1],[175,134,0],[123,71,1],[133,131,0],[78,81,1],[120,126,0],[106,80,1],[61,97,1],[124,128,0],[60,115,1],[61,105,1],[149,66,1],[192,80,1],[144,66,1],[188,131,0],[209,95,1],[196,83,1],[95,88,1],[98,112,0],[128,69,1],[195,128,0],[163,135,0],[169,69,1],[160,67,1],[68,72,1],[61,101,1],[57,124,0],[117,73,1],[169,135,0],[210,116,0],[55,74,1],[202,88,1],[73,130,0],[109,78,1],[190,98,1],[183,92,1],[184,75,1],[87,115,0],[63,69,1],[151,135,0],[59,86,1],[146,134,0],[60,90,1],[95,110,0],[184,103,1],[54,70,1],[59,121,0],[188,93,1],[198,126,0],[69,133,0],[56,128,0],[85,118,0],[71,74,1],[101,115,0],[180,73,1],[201,124,0],[107,119,0],[155,135,0],[180,94,1],[64,135,0],[113,123,0],[181,101,1]],[[373,159,0],[303,164,0],[390,103,1],[387,127,1],[393,117,1],[359,136,1],[287,118,1],[393,110,1],[296,133,1],[338,167,0],[284,138,1],[335,142,0],[373,101,1],[381,147,0],[307,80,1],[300,80,1],[291,163,0],[284,110,1],[371,110,1],[363,131,1],[319,81,1],[355,85,1],[372,144,0],[307,165,0],[350,84,1],[278,158,0],[366,144,0],[332,82,1],[261,141,1],[394,125,1],[381,130,1],[368,120,1],[370,115,1],[328,140,0],[382,99,1],[291,127,1],[373,93,1],[352,141,0],[282,101,1],[267,151,0],[372,105,1],[378,154,0],[323,81,1],[280,91,1],[270,153,0],[263,138,1],[285,161,0],[264,147,0],[283,81,1],[281,95,1],[377,99,1],[356,166,0],[317,141,0],[370,88,1],[273,155,0],[268,138,0],[365,163,0],[392,122,1],[346,167,0],[278,138,1],[281,86,1],[368,131,1],[387,100,1],[345,83,1],[289,122,1],[313,165,0],[366,87,1],[283,105,1],[290,138,1],[321,166,0],[342,167,0],[293,80,1],[362,143,0],[367,126,1],[295,164,0],[346,141,0],[288,80,1],[273,138,1],[351,167,0],[324,141,0],[381,151,0],[377,145,0],[375,132,1],[286,114,1],[317,166,0],[370,161,0],[360,86,1],[330,167,0],[314,81,1],[297,137,1],[341,142,0],[293,130,1],[299,164,0],[362,165,0],[392,106,1],[281,160,0],[339,83,1],[390,125,1],[376,157,0],[315,138,0],[358,143,0],[326,166,0],[328,82,1],[334,167,0],[356,139,1],[371,133,1],[373,97,1]],[[441,109,1],[463,186,0],[450,139,1],[456,154,0],[530,105,1],[472,104,1],[497,76,1],[521,186,0],[505,112,1],[440,129,1],[529,170,0],[479,79,1],[545,150,1],[494,171,0],[506,88,1],[473,94,1],[497,177,0],[539,135,1],[501,137,1],[534,109,1],[528,162,0],[541,128,1],[458,182,0],[519,145,1],[508,100,1],[501,181,0],[488,172,0],[454,157,0],[533,141,1],[474,86,1],[525,183,0],[500,130,1],[443,106,1],[493,75,1],[525,144,1],[446,136,1],[479,115,1],[522,152,0],[541,123,1],[504,84,1],[513,187,0],[438,123,1],[468,141,1],[529,175,0],[473,187,0],[540,139,1],[462,143,1],[452,166,0],[443,133,1],[493,145,1],[453,173,0],[517,104,1],[438,119,1],[515,144,1],[527,178,0],[458,151,0],[491,155,0],[451,101,1],[476,82,1],[488,145,1],[458,101,1],[545,146,1],[511,143,1],[546,161,1],[439,112,1],[539,116,1],[508,107,1],[463,101,1],[484,126,1],[474,107,1],[473,99,1],[487,75,1],[523,104,1],[467,102,1],[481,130,1],[490,167,0],[507,186,0],[453,161,0],[495,124,1],[543,142,1],[481,135,1],[536,138,1],[513,105,1],[485,143,1],[529,142,1],[504,184,0],[501,79,1],[507,92,1],[503,116,1],[486,176,0],[545,154,1],[477,112,1],[525,155,0],[482,77,1],[483,180,0],[479,184,0],[500,141,1],[490,123,1],[455,179,0],[481,139,1],[529,166,0],[473,140,1],[497,144,1],[517,187,0],[491,160,0],[498,126,1],[468,187,0],[546,166,1],[458,141,1],[473,90,1],[446,103,1],[537,112,1],[508,96,1],[454,140,1]]];
  var INK = [[64, 224, 208], [232, 70, 228], [255, 84, 28]], TEXT = 'LUKE CHRISINGER';
  var c = document.createElement('canvas'), x = c.getContext('2d'), P = [], N = [], cell = 5, k = 1, ox = 0, oy = 0, W = 0, H = 0, held = false, busy = false;
  c.className = 'wv-name'; c.setAttribute('aria-hidden', 'true'); mast.appendChild(c);
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  // lay out: where the signs' points and the name's pixels fall in the header right now
  function build() {
    var m = mast.getBoundingClientRect(), p = pic.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), r = document.createRange();
    r.selectNodeContents(h1); r = r.getBoundingClientRect();
    if (!p.width || !r.width) return false;
    W = Math.ceil(m.width); k = p.width / 1536; ox = p.left - m.left; oy = p.top - m.top; H = Math.ceil(oy + 206 * k);
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px';
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    N = []; S.forEach(function (g, i) { g.forEach(function (q) { N.push({ x: ox + q[0] * k, y: oy + q[1] * k, lit: q[2], g: i, h: hash(q[0] * 3 + q[1]) }); }); });
    // the name, set off screen in its own face and read back as a grid of pixels
    var cs = getComputedStyle(h1), t = document.createElement('canvas'), y = t.getContext('2d', { willReadFrequently: true });
    t.width = W; t.height = Math.ceil(oy);
    y.font = cs.fontWeight + ' ' + cs.fontSize + ' "Sixtyfour Convergence", ui-monospace, monospace';
    if ('letterSpacing' in y) y.letterSpacing = cs.letterSpacing;
    var tm = y.measureText(TEXT), left = r.left - m.left, base = r.top - m.top + (tm.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.9), sx = r.width / tm.width;
    y.setTransform(sx, 0, 0, 1, left, 0); y.fillText(TEXT, 0, base);
    var d = y.getImageData(0, 0, t.width, t.height).data, by = [[], [], []], u, v, i, ch, g, n = 0;
    N.forEach(function (q) { by[q.g].push(q); });
    cell = Math.max(2.5, r.width / 200); P = [];
    for (v = cell / 2; v < t.height; v += cell) for (u = cell / 2; u < W; u += cell) {
      i = (Math.floor(v) * t.width + Math.floor(u)) * 4 + 3;
      if (d[i] < 110) continue;
      ch = Math.floor((u - left) / r.width * TEXT.length); g = ch < 4 ? 0 : ch < 10 ? 1 : 2;
      P.push({ x: u, y: v, g: g, n: n++ });
    }
    // deal every sign point at least one pixel; drained halves leave first
    var at = [0, 0, 0];
    P.sort(function (a, b) { return hash(a.n) - hash(b.n); }).forEach(function (q) {
      var l = by[q.g], j = at[q.g]++, s = l[j % l.length];
      q.first = j < l.length;                                          // one pixel per point carries the glow while the sign stands
      q.s = s; q.d = (s.lit ? 0.22 : 0) + hash(q.n + 9) * 0.34; q.w = hash(q.n + 5) - 0.5;
    });
    return P.length > 0;
  }

  // one moment: t = 0 signs whole, 1 = name set; gaps = share of the lit tubes broken
  function draw(t, gaps, only) {
    var dark = matchMedia('(prefers-color-scheme: dark)').matches, step = Math.floor(t * 40), src = 3.4 * k + 0.5, i, q, e, col, a, b, z;
    x.clearRect(0, 0, W, H);
    N.forEach(function (q) { if (q.lit && q.h < gaps) { x.fillStyle = 'rgba(14,20,23,.92)'; z = 7 * k + 1; x.fillRect(Math.round(q.x - z / 2), Math.round(q.y - z / 2), z, z); } });
    if (only) return;
    for (i = 0; i < P.length; i++) {
      q = P[i]; e = ease((t - q.d) / 0.44); a = INK[q.g];
      var px = q.s.x + (q.x - q.s.x) * e + Math.sin(e * Math.PI) * q.w * 90 * k * 2, py = q.s.y + (q.y - q.s.y) * Math.pow(e, 0.8);
      if (e > 0 && e < 1) { px = Math.round(px / 3) * 3; py = Math.round(py / 3) * 3; }          // whole-pixel steps in flight
      if (e > 0.8 && t < 0.97 && hash(Math.round(q.y / cell) * 7 + step) < 0.16) px += (hash(step + q.y) < 0.5 ? -1 : 1) * cell * 1.6; // a row slips
      b = dark ? [255, 176 + 40 * (q.y / oy), 158] : [255, 48 + 60 * (q.y / oy), 24 + 66 * (q.y / oy)];
      z = Math.max(0, Math.min(1, (e - 0.72) / 0.28));
      col = [0, 1, 2].map(function (j) { return Math.round(a[j] + (b[j] - a[j]) * z); }).join(',');
      z = src + (cell + 0.2 - src) * e;
      if (e === 0 && !q.first) continue;
      if (e < 1) { x.fillStyle = 'rgba(' + col + ',.15)'; x.fillRect(px - z * 1.4, py - z * 1.4, z * 2.8, z * 2.8); }
      else { x.fillStyle = 'rgba(16,140,120,.5)'; x.fillRect(px - z / 2 - 4, py - z / 2, z, z); x.fillStyle = 'rgba(110,20,170,.5)'; x.fillRect(px - z / 2 + 4, py - z / 2 + 1, z, z); }
    }
    for (i = 0; i < P.length; i++) {                                                             // solid pixels over the glow
      q = P[i]; e = ease((t - q.d) / 0.44); a = INK[q.g];
      px = q.s.x + (q.x - q.s.x) * e + Math.sin(e * Math.PI) * q.w * 90 * k * 2; py = q.s.y + (q.y - q.s.y) * Math.pow(e, 0.8);
      if (e > 0 && e < 1) { px = Math.round(px / 3) * 3; py = Math.round(py / 3) * 3; }
      if (e > 0.8 && t < 0.97 && hash(Math.round(q.y / cell) * 7 + step) < 0.16) px += (hash(step + q.y) < 0.5 ? -1 : 1) * cell * 1.6;
      b = dark ? [255, 176 + 40 * (q.y / oy), 158] : [255, 48 + 60 * (q.y / oy), 24 + 66 * (q.y / oy)];
      z = Math.max(0, Math.min(1, (e - 0.72) / 0.28));
      x.fillStyle = 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(a[j] + (b[j] - a[j]) * z); }).join(',') + ')';
      z = src + (cell + 0.2 - src) * e;
      x.fillRect(px - z / 2, py - z / 2, z, z);
    }
  }
  function gapsAt(t) { return t <= 0 ? 0 : 0.4 * ease(t * 1.6); }
  function name(on) { h1.style.filter = on ? '' : 'opacity(0)'; }

  function run(from, to, ms, done) {
    var t0 = performance.now();
    requestAnimationFrame(function f(now) {
      if (held) return;
      var p = Math.max(0, Math.min(1, (now - t0) / ms)), t = from + (to - from) * p;
      draw(t, gapsAt(t));
      if (p < 1) requestAnimationFrame(f); else done();
    });
  }
  function cycle() {
    if (busy || held) return;
    if (document.hidden || mast.getBoundingClientRect().bottom < 200 || !build()) { setTimeout(cycle, 3000); return; }
    busy = true; draw(1, 0.2); name(false);
    run(1, 0, 2300, function () {                                   // the name falls into the signs
      setTimeout(function () {
        run(0, 1, 3400, function () {                               // the signs decay into the name
          name(true); draw(1, 0.2, true); busy = false;
          setTimeout(cycle, 20000 + Math.random() * 10000);
        });
      }, 1100);
    });
  }
  window.wvName = function (t) { held = true; if (!build()) return false; name(t == null || t >= 1.01); draw(Math.min(1, t), gapsAt(t)); return P.length; };
  var rz; addEventListener('resize', function () { if (busy || held) return; clearTimeout(rz); rz = setTimeout(function () { if (!busy && build()) draw(1, 0.2, true); }, 250); });
  mast.querySelector('.shuffle').addEventListener('click', function () { setTimeout(cycle, 500); });
  function start() { setTimeout(cycle, 2000); }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();

/* The header picture (2026-12-25): "The Flower at the End", the fourth paper theater set, played live on one canvas in
   .mast-show. A peepshow: sheets stand one behind another and the camera travels through them, past leaves, trees and
   mushrooms, to a flower that opens an eye, watches a man pole his boat past, then looks at us; it ends inside the pupil.
   Distances, camera, the eye's times and the shadows are those of the film script, fullscreen_theater-v1.py: 24 s, 12
   positions a second. New here: the frame is wider than 16:9, so the gates are squashed a little and the flower's shore
   runs on sideways, and the water is a sheet of its own. Pictures: /images/flower/, cut by site-images/flower/make.py.
   Rests off screen and in hidden tabs; one still picture under reduced motion. It took the place of the Sora reel
   and its glass. lcFlower.at(s) shows second s and stops there; lcFlower.play() goes on.
   Whole page (<div class="mast-show" data-theater>, home page): the canvas is fixed behind everything and the header is
   a clear window onto it. At the very top the film runs by the clock as before; from the first scroll on, the place on the
   page is the camera's place: the sheets go by along the list and the page ends before the open eye, in a second
   window (.foot-show). Text lies on a wash of paper (flower.css). Water, boat, rocking and blinks keep their clock. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var root = document.documentElement, foot = document.querySelector('.foot-show'), page = false;
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im = {}, sh = {}, left = 7;
  var LOOP = 24, S = 16 / 9, BACK = 3, STOP = 1.25; // the sheet's shape; depth of the last sheet; where the camera rests
  // measured by make.py: the openings' reach from the middle (1 = the edge)
  var GATES = [['leaves', 1, 0.853], ['trees', 1.5, 0.745], ['mushrooms', 2, 0.807]];
  var GROUND = { leaves: '#4e1568', trees: '#5ec02b', mushrooms: '#7b38ba' }; // each gate's strip of ground, carried on below the sheet
  var FLOWER = 2.0, MAN = 1.4; // sizes: 1.14 and 1.12 of the frame's height where the camera rests
  var DISC = 0.4236, PUPIL = 89 / 1440, EYE = { x: 734, y: 300, w: 1100, h: 841, cx: 1279, cy: 719 };
  var GAZE = [[0, 3], [6.5, 2], [6.75, 1], [12.75, 2], [12.92, 3], [13.08, 2], [13.25, 0]]; // 0 at us, 1 at the man, 2 half, 3 shut
  (function () {
    var w = 1.04, i;
    GATES[0].push(w);
    for (i = 1; i < 3; i++) { w = 1.06 * (GATES[i - 1][2] * w + GATES[i][1] - GATES[i - 1][1]); GATES[i].push(w); } // just wide enough to fill the opening before it
  })();

  function camera(t, end) {
    var u;
    if (t < 3) return 0;
    if (t < 11) { u = (t - 3) / 8; return STOP * u * u * (3 - 2 * u); }
    if (t < 15) return STOP;
    u = Math.min(1, (t - 15) / 8); u = u * u * (2 - u); // straight into the pupil: even growth, soft start
    return BACK - (BACK - STOP) * Math.pow(end / (BACK - STOP), u);
  }

  function nearest(A) { return FLOWER * DISC * PUPIL / (0.54 * Math.sqrt(A * A + 1)); } // how near the camera ends: the pupil covers the frame

  // everything below is in frame heights from the middle of the frame
  function put(i, x, y, w, h) { c.drawImage(i, x, y, w, h); }
  function flower(s, A, B, t, blink) {
    var w = S * s, x = -w / 2, y = -s / 2, e = 0.24, i = im.flower, W = i.naturalWidth, H = i.naturalHeight, k, g, n, r;
    c.fillStyle = '#fb0200'; c.fillRect(-A / 2 - 0.1, -B - 0.1, A + 0.2, 2 * B + 0.2);
    c.fillStyle = '#004bde'; c.fillRect(-A / 2 - 0.1, y + s * 0.95, A + 0.2, 2 * s);
    if (s < 6) for (g = 0; g < 2; g++) for (k = 0; x + w + k * e * w < A / 2; k++) { // the shore runs on: its outer strip, back and forth
      c.save(); if (g) c.scale(-1, 1);
      c.translate(x + w + (k + (k % 2 ? 0 : 1)) * e * w, y); if (k % 2 === 0) c.scale(-1, 1);
      c.drawImage(i, g ? 0 : W * (1 - e), 0, W * e, H, 0, 0, e * w * 1.004, s);
      c.restore();
    }
    put(i, x, y, w, s);
    for (k = 0; k < GAZE.length; k++) if (t >= GAZE[k][0]) n = GAZE[k][1];
    if (blink && n < 2) n = blink;
    var es = DISC * s / 1440, eh = im.eyes.naturalHeight / 4;
    c.drawImage(im.eyes, 0, n * eh, im.eyes.naturalWidth, eh, (EYE.x - EYE.cx) * es, (EYE.y - EYE.cy) * es, EYE.w * es, EYE.h * es);
    if (!n && s > 3) { // close up: circles, so the iris and the pupil keep a sharp edge
      [[207.5, '#0c0a0c'], [197.5, '#19aa3c'], [91, '#060506']].forEach(function (q) {
        r = q[0] * es; c.fillStyle = q[1]; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
      });
    }
  }
  function man(s, d, A, t) {
    var bob = Math.sin(t * Math.PI / 2), shift = Math.min(0.14, Math.max(-0.2, (0.93 - A / 2) / 1.12)), y, w, x, i = im.water, off = 0.013 / d;
    function him(p, o) {
      c.save(); c.translate(((0.0457 - 0.5) * S + shift + 0.3) * s + o, (0.0924 - 0.5 + 0.72 + 0.022 + bob * 0.0055) * s + o); c.rotate(0.008 * Math.sin(t * Math.PI / 4));
      put(p, -0.3 * s, -0.72 * s, 0.6111 * s, 0.7215 * s); c.restore();
    }
    c.globalAlpha = 0.38; him(sh.man, off); c.globalAlpha = 1; him(im.man, 0);
    y = (0.7854 - 0.5 - bob * 0.002) * s; w = 0.9139 * s;
    c.fillStyle = '#005ceb'; c.fillRect(-A / 2 - 0.1, y + 0.2 * s, A + 0.2, 2 * s);
    for (x = -((t * 0.022) % 0.9139) * s - w * Math.ceil(A / 2 / w); x < A / 2; x += w) put(i, x, y, w * 1.003, 0.2146 * s);
  }

  // t: second of the film; again: not the first round; clock: runs on when t rests; f: the frame { y: middle, h: height, B }
  function draw(t, again, clock, f, blink) {
    var el = page ? cv : box, w = el.clientWidth, h = el.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 1800 / w, Math.sqrt(2.6e6 / (w * h || 1))), k, g, z, a, q, B;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    f = f || { y: h / 2, h: h }; if (clock == null) clock = t;
    B = Math.max(f.y, h - f.y) / f.h;
    var A = w / f.h, u = f.h * cv.height / h, cam = camera(t, nearest(A));
    c.setTransform(u, 0, 0, u, cv.width / 2, f.y * cv.height / h); c.imageSmoothingQuality = 'high';
    box.lcDark = t >= 21.5 || (again && t < 0.5);
    if (t >= 23) { c.fillStyle = '#060506'; c.fillRect(-A, -B, 2 * A, 2 * B); return; }
    flower(FLOWER / (BACK - cam), A, B, t, blink);
    z = 2.5 - cam; if (z > 0.12) man(MAN / z, z, A, clock);
    var base = Math.max(A, S), sq = Math.max(0.72, Math.min(1, 1.12 / (base / S)));
    for (k = 2; k >= 0; k--) {
      g = GATES[k]; z = g[1] - cam; if (z < 0.12) continue;
      a = base * g[3] / z; if (a * g[2] * Math.min(1, sq * base / S) > 2.4 * Math.max(A, 1) && a / S * sq * g[2] > 4.8 * B) continue; // the frame lies wholly inside its opening
      c.save(); c.rotate(0.0028 * Math.sin(2 * Math.PI * (clock * (k + 2) / LOOP + k * 0.23))); q = a / S * sq;
      c.globalAlpha = 0.38; put(sh[g[0]], -a / 2 + 0.013 / z, -q / 2 + 0.013 / z, a, q);
      c.globalAlpha = 1; put(im[g[0]], -a / 2, -q / 2, a, q);
      if (q / 2 < B) { c.fillStyle = GROUND[g[0]]; c.fillRect(-a / 2, q / 2 - 0.004, a, 2 * B); }
      c.restore();
    }
    if (again && t < 0.5) { c.globalAlpha = 1 - t * 2; c.fillStyle = '#060506'; c.fillRect(-A, -B, 2 * A, 2 * B); c.globalAlpha = 1; } // out of the black
  }

  var time = 0, last = 0, raf = 0, shown = -1, round = 0, held = false, seen = true, on = false, ready = false, wired = false;
  function frame(now) {
    raf = 0;
    time += Math.min(0.2, (now - (last || now)) / 1000); last = now;
    if (time >= LOOP) { time -= LOOP; round++; }
    var p = Math.floor(time * 12);
    if (p !== shown) { shown = p; draw(p / 12, round > 0); }
    go();
  }
  function go() { if (on && !raf && seen && !held && !calm.matches) raf = requestAnimationFrame(frame); }
  function halt() { cancelAnimationFrame(raf); raf = 0; last = 0; }
  function still() { draw(held ? time : 12, false); }

  /* ---- whole page ---- */
  var pt = 0, clk = 0, pl = 0, pd = -1, blinkAt = 9, jump = true;
  var MAP = [[0, 3], [0.4, 11], [0.55, 15], [1, 0]]; // place on the page → second of the film; the last one is worked out below
  function mix(a, b, u) { return a + (b - a) * u; }
  function soft(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function target(p, A) { // the page ends where the open eye just fits the window
    var s = Math.min(1.7, 0.92 * A) / (DISC * EYE.w / 1440), want = Math.log(FLOWER / s / (BACK - STOP)) / Math.log(nearest(A) / (BACK - STOP)), a = 0, b = 1, i, u;
    for (i = 0; i < 24; i++) { u = (a + b) / 2; if (u * u * (2 - u) < want) a = u; else b = u; }
    MAP[3][1] = 15 + 8 * a;
    for (i = 1; i < 3 && p > MAP[i][0]; i++);
    return mix(MAP[i - 1][1], MAP[i][1], (p - MAP[i - 1][0]) / (MAP[i][0] - MAP[i - 1][0]));
  }
  function pageFrame(now) {
    raf = 0;
    var dt = pl ? Math.min(0.1, (now - pl) / 1000) : 0, w = cv.clientWidth, h = cv.clientHeight, y = Math.max(0, window.scrollY), max = Math.max(1, root.scrollHeight - window.innerHeight);
    pl = now; clk += dt;
    var h0 = box.offsetHeight, h1 = foot ? foot.offsetHeight : 0, top = y < 2, a = soft(y / h0), b = h1 ? soft(1 - (max - y) / h1) : 0;
    var f = { y: mix(mix(h0 / 2, h / 2, a), window.innerHeight - h1 / 2, b), h: mix(mix(h0, h, a), h1 || h, b) }, blink = 0, move = 0;
    if (held) ;
    else if (top && !jump) { pt += dt; if (pt >= LOOP) { pt -= LOOP; round++; } }
    else if (!top) { // a filtered list makes the page short: it still takes three screens of scrolling to cross the forest
      var to = target(Math.min(1, y / (max < 3 * h && y < max - 2 ? 3 * h : max)), w / f.h);
      move = to - pt; pt = jump || Math.abs(move) < 0.002 ? to : pt + move * (1 - Math.exp(-dt * 5));
      if (clk > blinkAt) { blink = clk < blinkAt + 0.17 || clk > blinkAt + 0.33 ? 2 : 3; if (clk > blinkAt + 0.5) { blink = 0; blinkAt = clk + 5 + Math.random() * 7; } }
    }
    jump = false;
    var k = Math.floor(clk * 12), sig = [k, y, w, h, h0, h1, Math.abs(move) > 0.002 ? pt : 0].join();
    if (sig !== pd) { // twelve positions a second at rest, every frame while the page moves
      pd = sig; draw(top && !held ? Math.floor(pt * 12) / 12 : pt, top && round > 0, k / 12, f, blink);
      root.style.setProperty('--th-top', Math.max(0, h0 - y) + 'px'); // the clear windows: no scanlines, no dead pixels on the picture
      root.style.setProperty('--th-foot', Math.max(0, h1 - (max - y)) + 'px');
    }
    if (!document.hidden) raf = requestAnimationFrame(pageFrame);
  }
  function wholePage() {
    page = true; jump = window.scrollY > 1;
    cv.className = 'theater'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); root.classList.add('th-on');
    document.addEventListener('visibilitychange', function () { pl = 0; if (!document.hidden && !raf && page) raf = requestAnimationFrame(pageFrame); });
    raf = requestAnimationFrame(pageFrame);
    window.lcFlower = { at: function (s) { held = true; pt = s; pd = -1; }, play: function () { held = false; pd = -1; } };
  }

  function begin() {
    ['leaves', 'trees', 'mushrooms', 'man'].forEach(function (n) { // each sheet's shadow: its own shape in ink
      var s = sh[n] = document.createElement('canvas'), x = s.getContext('2d'); s.width = im[n].naturalWidth / 2; s.height = im[n].naturalHeight / 2;
      x.drawImage(im[n], 0, 0, s.width, s.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#080408'; x.fillRect(0, 0, s.width, s.height);
    });
    ready = true;
  }
  function wire() {
    wired = true;
    if (window.ResizeObserver) new ResizeObserver(function () { if (!on) return; if (calm.matches || held) still(); else draw(Math.max(0, shown) / 12, round > 0); }).observe(box);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); else halt(); }).observe(box);
    if (calm.addEventListener) calm.addEventListener('change', function () { if (!on) return; if (calm.matches) { halt(); still(); } else go(); });
  }
  // since 2026-12-26 show.js deals this film or the other one (bedtime.js) and starts it here
  (window.lcShows = window.lcShows || {}).flower = {
    box: box,
    ready: function (done) {
      if (ready) return done();
      left = 7;
      ['leaves', 'trees', 'mushrooms', 'man', 'water', 'flower', 'eyes'].forEach(function (n) {
        var i = im[n] = new Image(); i.onload = function () { if (!--left) { begin(); done(); } }; i.src = '/images/flower/' + n + '.webp';
      });
    },
    on: function () {
      if (box.hasAttribute('data-theater') && !calm.matches) return wholePage();
      on = true; held = false; time = 0; round = 0; shown = -1; box.appendChild(cv);
      if (calm.matches) still(); else draw(0, false);
      if (!wired) wire();
      go();
    },
    off: function () { on = false; halt(); cv.remove(); box.lcDark = false; }
  };
  window.lcFlower = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s, false); },
    play: function () { held = false; go(); }
  };
})();

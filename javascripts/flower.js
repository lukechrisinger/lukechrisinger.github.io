/* The header picture (2026-12-25): "The Flower at the End", the fourth paper theater set, played live on one canvas in
   .mast-show. A peepshow: sheets stand one behind another and the camera travels through them, past leaves, trees and
   mushrooms, to a flower that opens an eye, watches a man pole his boat past, then looks at us; it ends inside the pupil.
   Distances, camera, the eye's times and the shadows are those of the film script, fullscreen_theater-v1.py: 24 s, 12
   positions a second. New here: the frame is wider than 16:9, so the gates are squashed a little and the flower's shore
   runs on sideways, and the water is a sheet of its own. Pictures: /images/flower/, cut by site-images/flower/make.py.
   Rests off screen and in hidden tabs; one still picture under reduced motion. It took the place of the Sora reel
   and its glass. lcFlower.at(s) shows second s and stops there; lcFlower.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im = {}, sh = {}, left = 7;
  var LOOP = 24, S = 16 / 9, BACK = 3, STOP = 1.25; // the sheet's shape; depth of the last sheet; where the camera rests
  // measured by make.py: the openings' reach from the middle (1 = the edge)
  var GATES = [['leaves', 1, 0.853], ['trees', 1.5, 0.745], ['mushrooms', 2, 0.807]];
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

  // everything below is in frame heights from the middle of the frame
  function put(i, x, y, w, h) { c.drawImage(i, x, y, w, h); }
  function flower(s, A, t) {
    var w = S * s, x = -w / 2, y = -s / 2, e = 0.24, i = im.flower, W = i.naturalWidth, H = i.naturalHeight, k, g, n, r;
    c.fillStyle = '#fb0200'; c.fillRect(-A / 2 - 0.1, -0.6, A + 0.2, 1.2);
    c.fillStyle = '#004bde'; c.fillRect(-A / 2 - 0.1, y + s * 0.95, A + 0.2, 2 * s);
    if (s < 6) for (g = 0; g < 2; g++) for (k = 0; x + w + k * e * w < A / 2; k++) { // the shore runs on: its outer strip, back and forth
      c.save(); if (g) c.scale(-1, 1);
      c.translate(x + w + (k + (k % 2 ? 0 : 1)) * e * w, y); if (k % 2 === 0) c.scale(-1, 1);
      c.drawImage(i, g ? 0 : W * (1 - e), 0, W * e, H, 0, 0, e * w * 1.004, s);
      c.restore();
    }
    put(i, x, y, w, s);
    for (k = 0; k < GAZE.length; k++) if (t >= GAZE[k][0]) n = GAZE[k][1];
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

  function draw(t, again) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 1800 / w), k, g, z, a, q;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    var A = w / h, u = cv.height, end = FLOWER * DISC * PUPIL / (0.54 * Math.sqrt(A * A + 1)), cam = camera(t, end);
    c.setTransform(u, 0, 0, u, cv.width / 2, u / 2); c.imageSmoothingQuality = 'high';
    box.lcDark = t >= 21.5 || (again && t < 0.5);
    if (t >= 23) { c.fillStyle = '#060506'; c.fillRect(-A, -1, 2 * A, 2); return; }
    flower(FLOWER / (BACK - cam), A, t);
    z = 2.5 - cam; if (z > 0.12) man(MAN / z, z, A, t);
    var base = Math.max(A, S), sq = Math.max(0.72, Math.min(1, 1.12 / (base / S)));
    for (k = 2; k >= 0; k--) {
      g = GATES[k]; z = g[1] - cam; if (z < 0.12) continue;
      a = base * g[3] / z; if (a * g[2] * Math.min(1, sq * base / S) > 2.4 * Math.max(A, 1)) continue; // the frame lies wholly inside its opening
      c.save(); c.rotate(0.0028 * Math.sin(2 * Math.PI * (t * (k + 2) / LOOP + k * 0.23))); q = a / S * sq;
      c.globalAlpha = 0.38; put(sh[g[0]], -a / 2 + 0.013 / z, -q / 2 + 0.013 / z, a, q);
      c.globalAlpha = 1; put(im[g[0]], -a / 2, -q / 2, a, q); c.restore();
    }
    if (again && t < 0.5) { c.globalAlpha = 1 - t * 2; c.fillStyle = '#060506'; c.fillRect(-A, -1, 2 * A, 2); c.globalAlpha = 1; } // out of the black
  }

  var time = 0, last = 0, raf = 0, shown = -1, round = 0, held = false, seen = true;
  function frame(now) {
    raf = 0;
    time += Math.min(0.2, (now - (last || now)) / 1000); last = now;
    if (time >= LOOP) { time -= LOOP; round++; }
    var p = Math.floor(time * 12);
    if (p !== shown) { shown = p; draw(p / 12, round > 0); }
    go();
  }
  function go() { if (!raf && seen && !held && !calm.matches) raf = requestAnimationFrame(frame); }
  function halt() { cancelAnimationFrame(raf); raf = 0; last = 0; }
  function still() { draw(held ? time : 12, false); }
  function begin() {
    ['leaves', 'trees', 'mushrooms', 'man'].forEach(function (n) { // each sheet's shadow: its own shape in ink
      var s = sh[n] = document.createElement('canvas'), x = s.getContext('2d'); s.width = im[n].naturalWidth / 2; s.height = im[n].naturalHeight / 2;
      x.drawImage(im[n], 0, 0, s.width, s.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#080408'; x.fillRect(0, 0, s.width, s.height);
    });
    box.appendChild(cv);
    if (calm.matches) still(); else draw(0, false);
    if (window.ResizeObserver) new ResizeObserver(function () { if (calm.matches || held) still(); else draw(Math.max(0, shown) / 12, round > 0); }).observe(box);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); else halt(); }).observe(box);
    if (calm.addEventListener) calm.addEventListener('change', function () { if (calm.matches) { halt(); still(); } else go(); });
    go();
    window.lcFlower = {
      at: function (s) { held = true; halt(); time = s; draw(s, false); },
      play: function () { held = false; go(); }
    };
  }
  ['leaves', 'trees', 'mushrooms', 'man', 'water', 'flower', 'eyes'].forEach(function (n) {
    var i = im[n] = new Image(); i.onload = function () { if (!--left) begin(); }; i.src = '/images/flower/' + n + '.webp';
  });
})();

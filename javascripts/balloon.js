/* The seventh header picture (2026-12-27): "Put That Light Out", a paper theater set played live on one canvas in .mast-show.
   Blackout in a small town. A man with his eyes closed flies his barrage balloon; the balloon has one eye, and it has seen the
   one lit window. The light goes out, the balloon sinks and falls asleep, and behind its back seven windows light up. It wakes,
   they all go dark at once, and while it looks for airplanes the first one lights again. A cat sleeps through it in an upturned
   helmet. 20 s, and the end meets the beginning.
   Ported from the film's own script (film.py), so all numbers are the film's, in the poster's pixels: 1736 of them are the
   film's height. New here: the frame is wider than 16:9, so the hills go on at both sides, each time as their own mirror image,
   and the bare ground at the foot is cropped. Picture: /images/balloon/pieces.webp, packed at the film's own size by make.py
   of the kit, which also prints AT.
   show.js deals this or another film. lcBalloon.at(s) shows second s and stops there; lcBalloon.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, grain, lens, lc;
  var LOOP = 20, FPS = 30, N = LOOP * FPS, TOP = 14, VIEW = 1506; // seconds, positions; the part of the film's height that shows
  var SKY = '#490b76', BEAM = '#b495d4', GROUND = '#fb6614', LAMP = '#fae41c', INK = '#120f0e', HILLS = 960, HILLX = 186, HORIZON = 1213;
  // the pieces: x, y, w, h in the picture, and their width and height in the film
  var AT = {
    balloon: [0, 0, 852, 457, 1370, 735], body: [858, 0, 299, 398, 480, 640], houses: [0, 463, 623, 332, 1001, 533],
    open: [629, 463, 373, 249, 600, 400], half: [0, 801, 373, 249, 600, 400], near: [379, 801, 373, 249, 600, 400], shut: [758, 801, 373, 249, 600, 400],
    openmask: [0, 1056, 373, 249, 600, 400], halfmask: [379, 1056, 373, 249, 600, 400], nearmask: [758, 1056, 373, 249, 600, 400],
    reel: [0, 1311, 255, 218, 410, 350], head: [250, 1705, 131, 156, 210, 250], front: [499, 1705, 149, 87, 240, 140],
    iris: [387, 1705, 106, 106, 171, 171], pupil: [654, 1705, 59, 59, 95, 95],
    asleep: [0, 1705, 244, 157, 392, 252.5], yawns: [261, 1311, 243, 178, 390.8, 286.9], rolled: [991, 1535, 244, 161, 391.5, 258.8],
    hills: [0, 1535, 985, 164, 1584, 264]
  };

  /* ---- the play: what, when ---- */
  var LIFT = [[0, 1], [4.9, 1], [9.2, -1], [13.2, -1], [17, 1], [20, 1]]; // 1 high, -1 asleep behind the roofs
  var LID = [[0, 'open'], [1.9, 'half'], [1.96, 'shut'], [2.1, 'half'], [2.18, 'open'], [5.7, 'half'], [6.8, 'near'], [7.7, 'shut'], [12.55, 'near'], [13.25, 'half'], [13.75, 'open'], [16.55, 'half'], [16.61, 'shut'], [16.75, 'half'], [16.83, 'open']];
  var LOOK = [[0, 1, 1], [4.35, 1, 1], [4.6, 0, 0], [5.6, 0, 0], [6.2, 0.55, 0.7], [12.5, 0.9, 1], [13.6, 0.9, 1], [14, 0, 0], [14.9, 0, 0], [15.15, -1, -0.1], [18, -1, -0.1], [18.18, 1, 1], [20, 1, 1]]; // the window, us, drowsy, us, the sky at the left, the window
  var WIN = [[2013, 1063.5], [2198, 1063.5], [2383, 1063.5], [2567.5, 1063.5], [2753.5, 1063.5], [2013, 1215], [2198.5, 1215], [2383, 1215], [2568, 1215], [2753.5, 1215]];
  var LIT = [[3, 0, 4], [3, 17.5, 21], [1, 8.6, 13], [9, 9.15, 13], [5, 9.6, 13], [3, 10.15, 13], [7, 10.6, 13], [0, 11.1, 13], [4, 11.5, 13]]; // which window, from, to
  var POSE = [[0, 'asleep'], [9.9, 'yawns'], [11.7, 'asleep'], [14.35, 'rolled'], [18.9, 'asleep']], FOOT = { asleep: [195.7, 240.4], yawns: [195.1, 274.8], rolled: [195.5, 247] };
  var sin = Math.sin, cos = Math.cos, PI = Math.PI, RAD = PI / 180;
  function ease(u) { return 0.5 - 0.5 * cos(PI * u); }
  function step(keys, t) { var v = keys[0], i; for (i = 0; i < keys.length && t >= keys[i][0] - 1e-3; i++) v = keys[i]; return v[1]; }
  function track(keys, t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    for (var i = 0, a, b, u; i + 1 < keys.length; i++) {
      a = keys[i]; b = keys[i + 1];
      if (a[0] <= t && t <= b[0]) { u = ease((t - a[0]) / (b[0] - a[0])); return a.slice(1).map(function (p, j) { return p + (b[j + 1] - p) * u; }); }
    }
    return keys[keys.length - 1].slice(1);
  }
  function lift(t) { return track(LIFT, t)[0]; }
  function turns(t, n) { return sin(2 * PI * n * t / LOOP); } // n whole turns in the loop

  /* ---- drawing, in the poster's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the poster's
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function put(n, x, y) { var q = AT[n]; c.drawImage(im, q[0], q[1], q[2], q[3], x, y, q[4], q[5]); }
  function shadow(x, y, w, h) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * PI); c.fill(); }
  function about(x, y, deg, sy) { c.translate(x, y); if (deg) c.rotate(deg * RAD); if (sy) c.scale(1, sy); c.translate(-x, -y); }
  function spin(p, x, y, deg, sy) { var a = deg * RAD, u = p[0] - x, v = (p[1] - y) * (sy || 1); return [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)]; } // where about() takes a point
  function hills() {
    var q = AT.hills, w = q[4], k = Math.floor((L - HILLX) / w), a, b, X = function (v) { return Math.round((HILLX + v - L) * U); };
    for (; HILLX + k * w < R; k++) {
      a = X(k * w); b = X((k + 1) * w);
      c.save(); c.setTransform(k % 2 ? -1 : 1, 0, 0, 1, k % 2 ? b : a, (HILLS - TOP) * U);
      c.drawImage(im, q[0] + 1, q[1], q[2] - 2, q[3], 0, 0, b - a, q[5] * U); c.restore();
    }
  }
  function beams(t) {
    c.beginPath();
    [[452, 150, 4, 80, 3.4, 0], [110, 440, 16, 96, 3, PI * 0.9]].forEach(function (b) { // the foot, the far end, how wide at both, how far it swings
      var k = 1335 / 1015, m = b[0] + (b[1] - b[0]) * k, w = (b[2] + (b[3] - b[2]) * k) / 2, d = b[4] * (sin(2 * PI * t / LOOP + b[5]) - sin(b[5]));
      [[b[0] - b[2] / 2, 1035], [b[0] + b[2] / 2, 1035], [m + w, -300], [m - w, -300]].forEach(function (p, i) { p = spin(p, b[0], 1035, d); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
      c.closePath();
    });
    c.fillStyle = BEAM; c.fill(); c.fillStyle = grain; c.fill();
  }
  function eye(t) {
    var lid = step(LID, t), g = track(LOOK, t), x = 1187 + g[0] * (g[0] > 0 ? 71 : 92) - 890, y = 421 + g[1] * 31 - 215, q = AT[lid], s = q[2] / q[4];
    put(lid, 890, 215);
    if (lid === 'shut') return;
    function lay(n, x, y) { var p = AT[n]; lc.drawImage(im, p[0], p[1], p[2], p[3], x * s - p[2] / 2, y * s - p[3] / 2, p[2], p[3]); }
    lc.globalCompositeOperation = 'copy'; lay('iris', x, y); // the iris shows only where the eye is white
    lc.globalCompositeOperation = 'source-over'; lay('pupil', x + g[0] * 32, y + g[1] * 28);
    lc.globalCompositeOperation = 'destination-in'; q = AT[lid + 'mask']; lc.drawImage(im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    c.drawImage(lens, 890, 215, 600, 400);
  }
  function cat(t) {
    var p = step(POSE, t), y = 1 + 0.01 * turns(t, 6), hop = 0, i, d;
    for (i = 1; i < POSE.length; i++) { // it ducks before it changes, and settles after
      d = t - POSE[i][0];
      if (d > -0.2 && d < 0) y *= 1 - 0.08 * ease((d + 0.2) / 0.2);
      else if (d >= 0 && d < 0.5) y *= 1 + 0.08 * Math.exp(-6 * d) * cos(d * 16) * (d < 0.05 ? -1 : 1);
      if (i > 2 && d > -0.1 && d < 0.25) hop = 20 * sin(PI * (d + 0.1) / 0.35);
    }
    shadow(1336, 1463, 158 - hop, 22 - hop * 0.2);
    c.save(); c.translate(1330, 1468 - hop); c.scale(1 + (1 - y) * 0.3, y); put(p, -FOOT[p][0], -FOOT[p][1]); c.restore();
  }
  function show(n) {
    var t = n / FPS, l = lift(t), bx = 620 - (1 - l) * 35, by = 20 + (1 - l) * 104 + 7 * turns(t, 4), bt = 1.1 * turns(t - 0.8, 4) + 0.8 * (1 - lift(t - 0.5));
    var lean = 0.35 * lift(t - 0.3) - 0.35, tall = 1 + 0.0035 * turns(t, 6), ry = 1137 + 2.5 * turns(t - 0.3, 6), a, b, d;
    paper(SKY, TOP - 2, HORIZON - TOP); beams(t); paper(GROUND, HORIZON, TOP + VIEW - HORIZON + 2); hills();
    shadow(2385, 1364, 532, 21);
    c.save(); c.translate(bx, by); about(1180, 400, bt); put('balloon', 530, 10); eye(t); c.restore();
    put('houses', 1883, 833);
    LIT.forEach(function (w) { if (t >= w[1] - 1e-3 && t < w[2] - 1e-3) { a = WIN[w[0]]; c.fillStyle = LAMP; c.fillRect(a[0] - 38, a[1] - 38, 76, 76); c.fillStyle = grain; c.fillRect(a[0] - 38, a[1] - 38, 76, 76); } });
    cat(t);
    shadow(663, 1481, 212, 30);
    c.save(); c.translate(330, 20); about(345, 1475, lean, tall);
    put('body', 105, 850);
    c.save(); about(354, 915, 0.8 * turns(t, 6) - 1.3 * (1 - lift(t - 0.45))); put('head', 250, 705); c.restore();
    put('front', 235, 850); c.restore();
    a = spin([355, ry], 345, 1475, lean, tall); a = [a[0] + 330, a[1] + 20]; b = spin([922, 684], 1180, 400, bt); b = [b[0] + bx, b[1] + by]; d = Math.hypot(b[0] - a[0], b[1] - a[1]) / 140;
    c.strokeStyle = INK; c.lineWidth = 6.5; c.beginPath(); c.moveTo(a[0] + (b[0] - a[0]) / d, a[1] + (b[1] - a[1]) / d); c.lineTo(b[0], b[1]); c.stroke(); // the cable starts behind the reel
    c.save(); c.translate(330, 20); about(345, 1475, lean, tall); c.translate(355, ry); c.rotate((0.7 * turns(t, 4) - 1.1 * (1 - l)) * RAD); put('reel', -205, -177); c.restore();
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1))), mid;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    U = cv.height / VIEW; A = cv.width / U;
    mid = 1543 + Math.min(Math.max((3086 - A) * 0.35, 0), 125); // in a narrow frame the man and the houses both stay in view
    L = mid - A / 2; R = mid + A / 2;
    c.setTransform(U, 0, 0, U, -L * U, -TOP * U); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 1;
    show(Math.floor(t * FPS + 1e-6) % N);
  }

  /* ---- the clock ---- */
  var time = 0, last = 0, raf = 0, shown = -1, held = false, seen = true, on = false, wired = false;
  function frame(now) {
    raf = 0;
    time = (time + Math.min(0.2, (now - (last || now)) / 1000)) % LOOP; last = now;
    var p = Math.floor(time * FPS);
    if (p !== shown) { shown = p; draw(p / FPS); }
    go();
  }
  function go() { if (on && !raf && seen && !held && !calm.matches) raf = requestAnimationFrame(frame); }
  function halt() { cancelAnimationFrame(raf); raf = 0; last = 0; }
  function still() { draw(held ? time : 0); } // at rest: as on the poster, one window lit and seen
  function prepare() {
    var x, d, i, g, v;
    lens = document.createElement('canvas'); lens.width = AT.open[2]; lens.height = AT.open[3]; lc = lens.getContext('2d');
    g = document.createElement('canvas'); g.width = g.height = 256; x = g.getContext('2d'); d = x.createImageData(256, 256); // the paper's grain
    for (i = 0; i < d.data.length; i += 4) { v = (Math.random() + Math.random() + Math.random() - 1.5) * 8; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0 ? 255 : 0; d.data[i + 3] = Math.abs(v); }
    x.putImageData(d, 0, 0); grain = c.createPattern(g, 'repeat');
  }
  function wire() {
    wired = true;
    if (window.ResizeObserver) new ResizeObserver(function () { if (!on) return; if (calm.matches || held) still(); else draw(Math.max(0, shown) / FPS); }).observe(box);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); else halt(); }).observe(box);
    if (calm.addEventListener) calm.addEventListener('change', function () { if (!on) return; if (calm.matches) { halt(); still(); } else go(); });
  }
  (window.lcShows = window.lcShows || {}).balloon = {
    box: box,
    ready: function (done) {
      if (grain) return done();
      im = new Image(); im.onload = function () { if (!grain) prepare(); done(); }; im.src = '/images/balloon/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcBalloon = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

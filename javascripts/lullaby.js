/* A header picture (2026-12-27): "The Lullaby", a paper theater set played live on one canvas in .mast-show.
   A man plays the accordion with his eyes closed; the accordion has an eye and sees everything: the seal that sings in its
   sleep, and us. It falls asleep, the rocket leaves without a sound, and it wakes and looks for it; at the end the rocket is
   back, and only we have seen it go. 22 s, and the end meets the beginning.
   The kit came as a film without its script, so all times, places and turns were measured on
   The-Lullaby-film-v1-clean.mp4, 1920x1080: O, TURN and HEAD are five readings a second, the rest are the formulas they gave.
   It moves smoothly like the film, 30 positions a second. New here: the frame is wider than 16:9, so the hills go on at both
   sides, each time as their own mirror image, and the bare ground at the foot is cropped. Picture: /images/lullaby/pieces.webp,
   packed at the film's own size by site-images/lullaby/make.py, which also prints AT.
   show.js deals this or another film. lcLullaby.at(s) shows second s and stops there; lcLullaby.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, grain, lens, lc;
  var LOOP = 22, FPS = 30, N = LOOP * FPS, TOP = 22, VIEW = 930; // seconds, positions; the part of the film's height that shows
  var FOOT = 901.2, HILLS = 651, HILLX = 78, SKY = '#05793a', GROUND = '#ec681b', BLUE = '#4690cc', INK = '#0f0d0b', THIN = 4.8;
  // the pieces: x, y, w, h in the picture
  var AT = {
    legs: [0, 0, 456, 302], endL: [462, 0, 187, 292], endR: [655, 0, 168, 292], foldL: [829, 0, 146, 292], foldR: [981, 0, 137, 292],
    open: [1124, 0, 367, 260], openmask: [0, 308, 367, 260], half: [373, 308, 367, 260], halfmask: [746, 308, 367, 260], near: [1119, 308, 367, 260], nearmask: [0, 574, 367, 260], shut: [373, 574, 367, 260],
    head: [746, 574, 199, 242], ring: [446, 840, 224, 139], front: [676, 840, 224, 139], iris: [1158, 840, 95, 95], pupil: [44, 1098, 44, 44],
    singing: [951, 574, 409, 219], rolled: [1366, 574, 421, 176], asleep: [0, 840, 440, 157], rocket: [906, 840, 85, 129], long: [997, 840, 45, 105], short: [0, 1098, 38, 66], moon: [1048, 840, 104, 104], hills: [0, 1003, 1790, 89]
  };

  /* ---- the play: what, when ---- */
  // how far apart the accordion's ends are
  var O = [575, 576.1, 579.3, 584.2, 590.6, 597.8, 605.4, 612.7, 619, 624, 627.1, 628.2, 626.3, 620.7, 611.8, 600.6, 587.9, 575, 555.5, 539.1, 527.2, 521, 521, 526.6, 537.7, 553.4, 573.1, 587.8, 602.7, 617.8, 632.3, 645.5, 656.5, 664.8, 670, 671.7, 671.6,
    671.2, 670.5, 669.7, 668.9, 668, 667.1, 666.5, 666.1, 666, 664.3, 659.5, 651.9, 641.4, 628.6, 614, 597.8, 580.8, 556.3, 528.8, 502.7, 478.9, 458.1, 441.3, 428.8, 421.1, 418.6, 418.5, 418.5, 418.5, 418.5, 418.5, 418.5, 418.5, 418.5, 418.5, 418.5,
    418.5, 418.5, 418.5, 418.5, 418.5, 418.5, 418.5, 418.5, 418.5, 418.6, 422, 432.4, 449, 470.9, 496.8, 525.2, 554.4, 579.8, 595.9, 609.4, 619.6, 626, 628.1, 627.6, 625.9, 623.1, 619.4, 614.9, 609.8, 604.4, 598.8, 593.4, 588.3, 583.8, 580.1, 577.4, 575.7];
  // how far the man leans, in hundredths of a degree: he follows the bellows a little late
  var TURN = [0, 1, 2, 4, 6, 10, 15, 21, 25, 29, 33, 35, 36, 35, 31, 26, 19, 11, 1, -7, -14, -18, -21, -22, -20, -15, -9, -2, 8, 19, 28, 38, 47, 55, 61, 64, 65, 65, 65, 65, 64, 64, 63, 62, 62, 62, 62, 60, 58, 53, 46, 38, 28, 17, 6, -6, -17, -28, -38, -48, -54, -60, -63, -64, -65,
    -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -65, -63, -59, -53, -44, -33, -21, -9, 3, 14, 23, 30, 34, 36, 36, 35, 33, 31, 28, 24, 21, 17, 13, 10, 6, 4, 2];
  // his head, in tenths of a degree
  var HEAD = [79, 84, 88, 89, 89, 86, 80, 73, 65, 56, 48, 41, 36, 34, 34, 39, 47, 58, 70, 83, 95, 104, 111, 114, 113, 109, 101, 91, 79, 66, 53, 41, 30, 22, 17, 15, 15, 18, 22, 25, 28, 30, 30, 29, 27, 23, 20, 16, 13, 14, 18, 25, 35, 47, 61, 76, 92, 107, 120, 131, 139, 145, 147, 147, 144,
    140, 137, 134, 132, 132, 133, 135, 138, 142, 146, 150, 153, 155, 155, 154, 152, 149, 145, 141, 138, 133, 127, 119, 111, 102, 94, 85, 78, 71, 66, 61, 58, 57, 55, 54, 52, 50, 49, 49, 50, 53, 56, 61, 67, 73];
  var LID = [[0, 'open'], [3.3, 'half'], [3.4, 'shut'], [3.6, 'half'], [3.7, 'open'], [10.5, 'half'], [11.4, 'near'], [12.1, 'shut'], [17.2, 'near'], [17.5, 'half'], [17.8, 'shut'], [18, 'half'], [18.267, 'open'], [19.367, 'half'], [19.433, 'shut'], [19.567, 'half'], [19.633, 'open']];
  // the iris and the pupil, from the middle of the eye: the seal, us, the seal that sings, drowsy, us, where the rocket was, the seal
  var LOOK = [[0, 16.3, 8, 27.3, 22], [1.9, 16.3, 8, 27.3, 22], [2.15, 0.6, 7.4, 0.3, 7], [5.1, 0.6, 7.4, 0.3, 7], [5.35, 19.4, 8.3, 32.4, 22.3], [9.9, 19.4, 8.3, 32.4, 22.3], [10.43, 4.3, 8.4, 6.7, 18.8], [18.27, 4.3, 8.4, 6.7, 13], [18.42, 0.9, 7.2, 0.5, 6.8],
    [18.9, 0.9, 7.2, 0.5, 6.8], [19.1, -36.2, 7.7, -52.2, 18.6], [20.1, -36.2, 7.7, -52.2, 19.2], [20.35, 16.6, 8, 27.6, 22], [22, 16.3, 8, 27.3, 22]];
  var POSE = [[0, 'asleep'], [5.9, 'singing'], [9.5, 'asleep'], [12.767, 'rolled'], [20.6, 'asleep']];
  var DUCK = [0, -0.007, -0.025, -0.05, -0.074, -0.092, -0.1, -0.071, 0.032, -0.002, -0.025, -0.034, -0.031, -0.02, -0.008, 0.002, 0.008, 0.006, 0.002], CHANGE = [177, 285, 382, 618]; // it ducks and stretches when it changes, from 6 positions before
  // the jacket's outline around (770, 480): the angle, and how far out it is with the ends as far apart as in WIDE
  var WIDE = [418.5, 479, 527, 575, 628, 671.5], COAT = [
    [-16, 318, 348, 365, 385, 408, 428], [-12, 330, 360, 384, 405, 428, 446], [-10, 340, 373, 399, 424, 452, 473], [-7, 346, 382, 409, 436, 468, 492], [-4, 345, 376, 402, 430, 460, 485], [-2, 342, 370, 395, 418, 449, 470], [4, 325, 350, 370, 392, 415, 432],
    [12, 305, 325, 340, 352, 362, 372], [20, 283, 303, 314, 322, 325, 331], [28, 268, 274, 279, 284, 288, 291], [36, 247, 251, 254, 256, 259, 260], [44, 232, 233, 236, 236, 238, 240], [52, 222, 223, 224, 224, 225, 226], [60, 217, 217, 218, 218, 218, 217], [75, 206, 206, 206, 206, 206, 206],
    [90, 202, 202, 202, 202, 202, 202], [108, 212, 212, 212, 212, 212, 212], [124, 228, 228, 229, 230, 230, 230], [132, 235, 236, 238, 238, 240, 240], [140, 248, 251, 253, 254, 256, 258], [148, 266, 272, 276, 278, 282, 283], [156, 287, 296, 303, 309, 314, 319],
    [164, 306, 324, 336, 345, 352, 358], [172, 320, 342, 358, 377, 391, 410], [178, 326, 354, 376, 400, 426, 446], [182, 331, 362, 386, 412, 440, 464], [186, 333, 365, 393, 422, 452, 479], [190, 326, 357, 382, 406, 433, 456], [194, 314, 340, 358, 374, 402, 422], [198, 300, 322, 340, 358, 380, 400]];
  var sin = Math.sin, cos = Math.cos, PI = Math.PI, RAD = PI / 180;
  function step(keys, t) { var v = keys[0], i; for (i = 0; i < keys.length && t >= keys[i][0] - 1e-3; i++) v = keys[i]; return v; }
  function track(keys, t) {
    for (var i = 0, a, b, u; i + 1 < keys.length; i++) {
      a = keys[i]; b = keys[i + 1];
      if (a[0] <= t && t < b[0]) { u = (t - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); return a.slice(1).map(function (p, j) { return p + (b[j + 1] - p) * u; }); }
    }
    return keys[keys.length - 1].slice(1);
  }
  function curve(a, t) { // a smooth line through the readings, round the loop
    var x = t * 5, i = Math.floor(x), u = x - i, n = a.length, p = a[(i + n - 1) % n], q = a[i % n], r = a[(i + 1) % n], s = a[(i + 2) % n];
    return q + 0.5 * u * (r - p + u * (2 * p - 5 * q + 4 * r - s + u * (3 * (q - r) + s - p)));
  }

  /* ---- drawing, in the film's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the film's
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function put(n, ax, ay) { var q = AT[n]; c.drawImage(im, q[0], q[1], q[2], q[3], -ax, -ay, q[2], q[3]); } // (ax, ay) of the piece at 0, 0
  function folds(n, ax, ay, tight) { // squeezed, their ink stays as thick as it was
    put(n, ax, ay);
    if (tight < 0.95) { c.globalCompositeOperation = 'darken'; put(n, ax + (1 - tight) * 1.6 / tight, ay); c.globalCompositeOperation = 'source-over'; }
  }
  function at(x, y, deg, sx, sy, f) { c.save(); c.translate(x, y); if (deg) c.rotate(deg * RAD); c.scale(sx, sy); f(); c.restore(); }
  function shadow(x, y, w, h) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * PI); c.fill(); }
  function hills() {
    var q = AT.hills, w = q[2], k = Math.floor((L - HILLX) / w), a, b, X = function (v) { return Math.round((HILLX + v - L) * U); };
    for (; HILLX + k * w < R; k++) {
      a = X(k * w); b = X((k + 1) * w);
      c.save(); c.setTransform(k % 2 ? -1 : 1, 0, 0, 1, k % 2 ? b : a, (HILLS - TOP) * U);
      c.drawImage(im, q[0] + 1, q[1], w - 2, q[3], 0, 0, b - a, q[3] * U); c.restore();
    }
  }
  function rocket(n, t) {
    if (t >= 16.6 && t < 20.2) return;
    var y = 656.9, x = 266.6, d;
    if (t >= 13.5 && t < 16.6) y -= 179 * Math.pow((t - 13.5) / 1.633, 2.39);
    if (t >= 20.2 && t < 21.5) { d = 21.5 - t; y -= 494 * d * d; }
    if (t >= 13 && t < 14.4 && Math.floor(n / 6) % 2) x += 1.2; // it trembles before it goes
    if ((t >= 13.6 && t < 16.6) || (t >= 20.2 && t < 21.4)) at(x, y + 32.5, 0, 1, 1, function () { var s = Math.floor(n / 2.5) % 2 ? 'long' : 'short'; put(s, AT[s][2] / 2, 0); });
    at(x, y, 0, 1, 1, function () { put('rocket', 42.5, 64.6); });
  }
  function seal(n, t, breath) {
    var p = step(POSE, t)[1], y = 1 + 0.0187 * breath, hop = 0, i, d;
    if (p === 'singing') y += 0.027 * sin(2 * PI * 0.8475 * (t - 5.85));
    for (i = 0; i < CHANGE.length; i++) y += DUCK[n - CHANGE[i] + 6] || 0;
    [12.648, 20.5].forEach(function (h) { d = (t - h) / 0.352; if (d > 0 && d < 1) hop = 14.2 * sin(PI * d); }); // it rolls over with a small jump
    shadow(1239, 888, 235 * (1 - hop * 0.0096), 18.5 * (1 - hop * 0.0096));
    at(p === 'rolled' ? 1233.15 : 1235.65, 895 - hop, 0, 1 - 0.35 * (y - 1), y, function () { if (p === 'asleep') put(p, 220, 150.7); else if (p === 'singing') put(p, 204.7, 212.7); else put(p, 210.7, 169.3); });
  }
  function coat(o) { // the jacket with its sleeves, one round outline
    var i = 0, u, p, q, m, k = COAT.length, P;
    while (i < WIDE.length - 2 && o > WIDE[i + 1]) i++;
    u = Math.min(Math.max((o - WIDE[i]) / (WIDE[i + 1] - WIDE[i]), 0), 1);
    P = COAT.map(function (a) { var d = a[i + 1] + (a[i + 2] - a[i + 1]) * u - THIN / 2; return [770 + d * cos(a[0] * RAD), 480 - d * sin(a[0] * RAD)]; });
    c.beginPath(); c.moveTo(P[0][0], P[0][1]);
    for (m = 0; m < k - 1; m++) { // through every point
      p = P[Math.max(m - 1, 0)]; q = P[Math.min(m + 2, k - 1)];
      c.bezierCurveTo(P[m][0] + (P[m + 1][0] - p[0]) / 6, P[m][1] + (P[m + 1][1] - p[1]) / 6, P[m + 1][0] - (q[0] - P[m][0]) / 6, P[m + 1][1] - (q[1] - P[m][1]) / 6, P[m + 1][0], P[m + 1][1]);
    }
    c.closePath(); c.fillStyle = BLUE; c.fill(); c.fillStyle = grain; c.fill(); c.strokeStyle = INK; c.lineWidth = THIN; c.stroke();
  }
  function man(t, breath) {
    var o = curve(O, t), r = curve(TURN, t) / 100, hr = curve(HEAD, t) / 10, b = 1 + 0.004 * breath, mid = 794.85 + 8.442 * r - 0.02243 * o;
    var xl = mid - o / 2, yl = 501.04 - 1.6 * breath - 0.26 * r, xr = mid + o / 2, yr = 503.75 - 1.58 * breath + 8.94 * r;
    var tight = 1 + (o - 575) * (o < 575 ? 0.00303 : 0.00138); // how wide the folds stand open
    var lid = step(LID, t)[1], g = track(LOOK, t).map(function (v) { return v + 0.6; }), high = (0.6148 + (r < 0 ? 0.016 : 0.033) * r) / 0.6267, q;
    shadow(762.5, 900.5, 203, 19);
    at(754.1, FOOT, 1.047 * r, 1, b, function () { put('legs', 228, 292.7); c.translate(-754.1, -FOOT); coat(o); });
    at(757.9 + 9.435 * r, 306.64 - 2.375 * breath, 4.983 + 3.306 * r, 1, b, function () { put('ring', 111.7, 93.1); });
    at(762.73 + 10.43 * r + 0.54 * hr, 265.82 - 2.53 * breath + 0.05 * hr, hr, 1, b, function () { put('head', 99.2, 201.2); });
    at(757.9 + 9.435 * r, 306.64 - 2.375 * breath, 4.983 + 3.306 * r, 1, b, function () { put('front', 111.7, 93.1); });
    at(792.27 + 6.92 * r, 504.06 - 1.58 * breath + 4.54 * r, r, 1, high * b, function () {
      put(lid, 183.6, 129.7);
      if (lid === 'shut') return;
      lc.globalCompositeOperation = 'copy'; q = AT.iris; lc.drawImage(im, q[0], q[1], q[2], q[3], 183.6 + g[0] - q[2] / 2, 129.7 + g[1] / high - q[3] / 2, q[2], q[3]); // the iris shows only where the eye is white
      lc.globalCompositeOperation = 'source-over'; q = AT.pupil; lc.drawImage(im, q[0], q[1], q[2], q[3], 183.6 + g[2] - q[2] / 2, 129.7 + g[3] / high - q[3] / 2, q[2], q[3]);
      lc.globalCompositeOperation = 'destination-in'; q = AT[lid + 'mask']; lc.drawImage(im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
      c.drawImage(lens, -183.6, -129.7);
    });
    at(xl, yl, r, 1, b, function () { // the folds are squeezed, and lie on the panel
      c.save(); c.translate(27.5, 0); c.scale(tight, 1); folds('foldL', 3.3, 143.75, tight); c.restore(); put('endL', 145.8, 143.75);
    });
    at(xr, yr, r, 1, b, function () { c.save(); c.translate(-15.4, 0); c.scale(tight, 1); folds('foldR', 133.8, 145.8, tight); c.restore(); put('endR', 30, 145.8); });
  }
  function show(n) {
    var t = n / FPS, breath = sin(2 * PI * 6 * t / LOOP);
    paper(SKY, TOP - 2, 740 - TOP);
    at(1483, 135.13 + 3.75 * sin(2 * PI * 2 * t / LOOP), 0, 1, 1, function () { put('moon', 52, 52); });
    rocket(n, t); paper(GROUND, 738, TOP + VIEW - 736); hills();
    man(t, breath); seal(n, t, breath);
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1))), mid;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    U = cv.height / VIEW; A = cv.width / U;
    mid = 960 - Math.min(Math.max((1700 - A) * 0.35, 0), 105); // in a narrow frame the rocket and the seal both stay in view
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
  function still() { draw(held ? time : 19.2); } // at rest: awake again, and the rocket is gone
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
  (window.lcShows = window.lcShows || {}).lullaby = {
    box: box,
    ready: function (done) {
      if (grain) return done();
      im = new Image(); im.onload = function () { if (!grain) prepare(); done(); }; im.src = '/images/lullaby/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcLullaby = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

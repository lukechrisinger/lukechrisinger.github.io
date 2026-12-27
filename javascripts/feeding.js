/* The eighth header picture (2026-12-27): "Feeding Time", a paper theater set played live on one canvas in .mast-show.
   Morning on a border, in a war that has not happened. A man with his eyes closed feeds the pigeons, as he does every day; the
   pigeons are drones. Two peck. The huge one has one eye, and it has seen the bucket. The nearest small one steals a grain and
   brings it up, the huge one swallows it, hops, and finds us looking. It falls asleep, the man throws two new grains, and it
   wakes to the bucket again. A stork sleeps through it on a tank trap. 20 s, and the end meets the beginning.
   Ported from the film's own script (film.py), so all numbers are the film's, in the poster's pixels: 1120 of them are the
   film's height. New here: the frame is wider than 16:9, so the hills go on at both sides, each time as their own mirror image,
   and the bare sky and ground are cropped. Picture: /images/feeding/pieces.webp, packed by make.py of the kit, which also
   prints AT.
   show.js deals this or another film. lcFeeding.at(s) shows second s and stops there; lcFeeding.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, grain, lens, lc;
  var LOOP = 20, FPS = 30, N = LOOP * FPS, TOP = 138, VIEW = 948; // seconds, positions; the part of the film's height that shows
  var SKY = '#fddf28', GROUND = '#289849', INK = '#121418', HORIZON = 634;
  // the pieces: x, y, w, h in the picture, and their place and size on the poster (the small drones, the stork and the legs: on their sheet)
  var AT = {
    body: [0, 0, 344, 594, 54, 466, 344, 594], drone: [350, 0, 562, 403, 436, 205, 562, 403], clatters: [918, 0, 240, 367, 612, 478, 293, 447],
    sleeps: [1164, 0, 221, 311, 148, 546, 270, 379], open: [1391, 0, 300, 240, 534, 274, 300, 240], openmask: [1697, 0, 300, 240, 534, 274, 300, 240],
    half: [0, 600, 300, 240, 534, 274, 300, 240], halfmask: [306, 600, 300, 240, 534, 274, 300, 240], near: [612, 600, 300, 240, 534, 274, 300, 240],
    nearmask: [918, 600, 300, 240, 534, 274, 300, 240], shut: [1224, 600, 300, 240, 534, 274, 300, 240], bucket: [1530, 600, 255, 223, 111, 628, 255, 223],
    head: [1791, 600, 156, 200, 163, 330, 156, 200], stand: [0, 846, 267, 193, 69, 119, 387, 280], sits: [273, 846, 233, 193, 1112, 639, 284, 235],
    peck: [512, 846, 266, 177, 563, 146, 385, 256], blocks: [784, 846, 974, 175, 373, 658, 974, 175], up: [1764, 846, 247, 172, 328, 860, 247, 172],
    fly: [0, 1045, 225, 170, 1112, 143, 306, 231], hills: [0, 1221, 2129, 152, -101, 488, 2129, 152], tower: [0, 1379, 17, 117, 74, 392, 17, 117],
    blades: [23, 1379, 109, 106, 23, 324, 109, 106], front: [138, 1379, 122, 87, 175, 499, 122, 87], legs: [266, 1379, 134, 81, 312, 432, 122, 74],
    iris: [406, 1379, 78, 78, -39, -39, 78, 78], p0: [490, 1379, 194, 34, 364, 200, 194, 34], p1: [690, 1379, 185, 33, 873, 197, 185, 33],
    p2: [881, 1379, 146, 29, 356, 452, 146, 29], p3: [1033, 1379, 156, 29, 917, 455, 156, 29], feet: [1195, 1379, 75, 23, 218, 370, 94, 29],
    s1: [1276, 1379, 82, 20, 1330, 128, 111, 27], s2: [1364, 1379, 71, 20, 1064, 227, 97, 27], s0: [1441, 1379, 82, 19, 1100, 129, 112, 26],
    s3: [1529, 1379, 71, 19, 1369, 236, 96, 26], grain: [1606, 1379, 23, 13, -11.3, -6.2, 23, 13]
  };

  /* ---- the play: what, when ---- */
  var LID = [[0, 'open'], [2.5, 'half'], [2.6, 'shut'], [2.76, 'half'], [2.86, 'open'], [10.05, 'half'], [11, 'open'], [12.2, 'half'], [12.28, 'shut'], [12.42, 'half'], [12.5, 'open'], [14.7, 'half'], [15.3, 'near'], [15.8, 'shut'], [17.5, 'near'], [17.9, 'half'], [18.2, 'shut'], [18.35, 'half'], [18.5, 'open']];
  var LOOKX = [[0, -1], [5.5, -1], [5.8, -0.85], [6.6, -0.9], [7.3, -1.1], [8.2, -1.1], [9.2, -1.05], [11.15, -1.05], [11.35, 0], [13, 0], [13.2, 1], [14.4, 1], [14.9, 0.3], [18.8, 0.3], [19, -1], [20, -1]]; // the bucket, the thief, us, the stork, drowsy, the bucket
  var LOOKY = [[0, 1], [5.5, 1], [5.8, 1.15], [6.6, 1.1], [7.3, 1], [8.2, 0.9], [9.2, 0.6], [11.15, 0.6], [11.35, 0], [13, 0], [13.2, 0.7], [14.4, 0.7], [14.9, 0.9], [18.8, 0.6], [19, 1], [20, 1]];
  var STORK = [[0, 'sleeps'], [12.9, 'clatters'], [14.3, 'sleeps'], [15.6, 'sits'], [18.7, 'sleeps']], FOOT = { sleeps: [248, 919], clatters: [740, 919], sits: [1212, 869] };
  var PECKS = [[0.4, 1.5, 3, 4.3, 12.7, 13.8, 15.2, 16.4, 18.9], [0.95, 2.2, 3.65, 5, 13.2, 14.5, 15.9, 17.4, 19.4]], DOWN = 0.48;
  var TILT = [[0, 0], [15.6, 0], [16, -2.6], [16.3, 4.2], [16.9, 3.6], [17.7, 0], [20, 0]]; // the bucket, when he throws
  var FLYX = [[5.75, 454], [7.3, 395], [7.5, 395], [7.65, 386], [7.85, 395], [9.3, 450], [9.6, 450], [9.72, 459], [9.95, 450], [11.6, 454]]; // the thief
  var FLYY = [[5.75, 938], [6.1, 905], [7.3, 634], [7.5, 634], [7.65, 645], [7.85, 634], [9.3, 484], [9.95, 484], [11.6, 938]];
  var FACE = [[5.75, 1], [8.25, 1], [8.6, -1], [10.4, -1], [10.75, 1], [11.6, 1]];
  var LEAN = [[0, 0], [8.6, 0], [9.6, 1], [10, 1], [10.3, 0], [20, 0]];
  var GRAINS = [[652, 1052], [676, 1036], [698, 1049], [694, 1063], [937, 1051], [972, 1065], [997, 1044], [1015, 1056]];
  var EATEN = [[724, 1058, 4.55, 17.35, 16.25], [1036, 1062, 5.25, 17.62, 16.3]]; // where, eaten at, lands again at, thrown at
  var HUB = [[465, 217], [967, 214], [446, 466], [989, 469]], HUBS = [[1159, 140], [1383, 140], [1121, 239], [1410, 247]];
  var sin = Math.sin, cos = Math.cos, exp = Math.exp, PI = Math.PI, RAD = PI / 180;
  function ease(u) { return 0.5 - 0.5 * cos(PI * u); }
  function step(keys, t) { var v = keys[0], i; for (i = 0; i < keys.length && t >= keys[i][0] - 1e-3; i++) v = keys[i]; return v[1]; }
  function track(keys, t) {
    if (t < keys[0][0]) return keys[0][1];
    for (var i = 0, a, b; i + 1 < keys.length; i++) {
      a = keys[i]; b = keys[i + 1];
      if (a[0] <= t && t <= b[0]) return a[1] + (b[1] - a[1]) * ease((t - a[0]) / (b[0] - a[0]));
    }
    return keys[keys.length - 1][1];
  }
  function turns(t, n) { return sin(2 * PI * n * t / LOOP); } // n whole turns in the loop
  function rock(t) { return 2 * turns(t, 5) + track(TILT, (t + LOOP) % LOOP); }
  function blade(n) { var k = cos(2 * PI * n); return (k < 0 ? -1 : 1) * Math.max(Math.abs(k), 0.14); } // a propeller from the side, after n turns
  function squash(t, times) { // it ducks before it changes, and settles after
    return times.reduce(function (y, a) {
      var d = t - a;
      if (d > -0.18 && d < 0) return y * (1 - 0.1 * ease((d + 0.18) / 0.18));
      if (d >= 0 && d < 0.5) return y * (1 + 0.08 * exp(-6 * d) * cos(d * 16) * (d < 0.05 ? -1 : 1));
      return y;
    }, 1);
  }

  /* ---- drawing, in the poster's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the poster's
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function put(n) { var q = AT[n]; c.drawImage(im, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]); }
  function shadow(x, y, w, h) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * PI); c.fill(); }
  function about(x, y, deg, sx, sy) { c.translate(x, y); if (deg) c.rotate(deg * RAD); c.scale(sx, sy); c.translate(-x, -y); }
  function from(x, y, deg, sx, sy, u, v) { c.translate(x, y); if (deg) c.rotate(deg * RAD); c.scale(sx, sy); c.translate(-u, -v); } // the sheet's point u, v comes to x, y
  function corn(x, y, deg) { c.save(); c.translate(x, y); if (deg) c.rotate(deg * RAD); put('grain'); c.restore(); }
  function hills() {
    var q = AT.hills, w = q[6], k = Math.floor((L - q[4]) / w), a, b, X = function (v) { return Math.round((q[4] + v - L) * U); };
    for (; q[4] + k * w < R; k++) {
      a = X(k * w); b = X((k + 1) * w);
      c.save(); c.setTransform(k % 2 ? -1 : 1, 0, 0, 1, k % 2 ? b : a, (q[5] - TOP) * U);
      c.drawImage(im, q[0] + 1, q[1], q[2] - 2, q[3], 0, 0, b - a, q[7] * U); c.restore();
    }
  }
  function eye(t) {
    var lid = step(LID, t), q = AT[lid], gx = track(LOOKX, t), gy = track(LOOKY, t), x = 686 + 57.3 * gx - q[4], y = 377 + 22 * gy - q[5], p = AT.iris;
    put(lid);
    if (lid === 'shut') return;
    lc.globalCompositeOperation = 'copy'; lc.drawImage(im, p[0], p[1], p[2], p[3], x + p[4], y + p[5], p[6], p[7]); // the iris shows only where the eye is white
    lc.globalCompositeOperation = 'source-over'; lc.fillStyle = INK; lc.beginPath(); lc.arc(x + 16 * gx, y + 9 * gy, 17.2, 0, 2 * PI); lc.fill();
    lc.globalCompositeOperation = 'destination-in'; p = AT[lid + 'mask']; lc.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, q[6], q[7]);
    c.drawImage(lens, q[4], q[5], q[6], q[7]);
  }
  function boss(t) { // the huge drone: it leans, swallows, hops and lands
    var gulp = t > 9.8 && t < 10.1 ? -0.045 * sin(PI * (t - 9.8) / 0.3) : 0, up = t > 10.2 && t < 11.45 ? 30 * Math.pow(sin(PI * (t - 10.2) / 1.25), 0.8) : 0;
    var land = t >= 11.45 && t < 12.2 ? -0.03 * exp(-6 * (t - 11.45)) * cos((t - 11.45) * 16) : 0, u = t - 9.95, n = 0;
    if (u > 0 && u < 1.75) n = 8 * (u < 0.6 ? u * u / 1.2 : u < 1.15 ? u - 0.3 : 1.15 - (1.75 - u) * (1.75 - u) / 1.2) / 1.15; // eight turns of the propellers
    c.save(); c.translate(0, -up);
    c.save(); from(698, 675, 0, 1.1, 1.1, 374, 503); put('legs'); c.restore();
    about(708, 605, 0.7 * turns(t, 3) - 1.5 * track(LEAN, t), 1 - gulp * 0.6 - land * 0.6, 1 + 0.008 * turns(t, 6) + gulp + land);
    put('drone'); eye(t);
    HUB.forEach(function (h, i) { c.save(); about(h[0], h[1], 0, blade(n), 1); put('p' + i); c.restore(); });
    c.restore();
  }
  function stork(t) {
    var p = step(STORK, t), y = squash(t, [12.9, 14.3, 15.6, 18.7]) * (1 + 0.01 * turns(t + 0.7, 5));
    c.save(); from(1201, 677, p === 'clatters' ? 1.6 * sin((t - 12.9) * 12 * PI) : 0, 0.82, 0.82 * y, FOOT[p][0], FOOT[p][1]); put(p); c.restore();
  }
  function pigeon(t, times, x, y) {
    var low = false, s = 1;
    times.forEach(function (a) {
      if (t >= a - 1e-3 && t < a + DOWN - 1e-3) low = true;
      [a, a + DOWN].forEach(function (b) { if (t - b > -0.07 && t - b < -1e-3) s *= 0.95; });
      if (t > a + 0.12 && t < a + 0.36) s *= 1 - 0.05 * sin(PI * (t - a - 0.12) / 0.24);
    });
    shadow(x + 9, y - 2, 61, 10);
    c.save(); if (low) from(x, y, 0, 0.69, 0.69 * s, 777, 394); else from(x, y, 0, 0.69, 0.69 * s, 266, 395); put(low ? 'peck' : 'stand'); c.restore();
  }
  function man(t) {
    c.save(); about(205, 1045, 0.22 * rock(t - 0.2), 1, 1 + 0.004 * turns(t, 6)); put('body');
    c.save(); about(236, 524, -1.125 * rock(t - 0.4), 1, 1); put('head'); c.restore(); put('front');
    about(236, 765, rock(t), 1, 1); put('bucket'); c.restore();
  }
  function thief(t) {
    var x, y, d, h, y2;
    if (t < 5.75 - 1e-3 || t >= 11.6 - 1e-3) { // on the ground, its beak up
      shadow(461, 1044, 70, 12);
      c.save(); about(454, 1046, 0, 1, squash(t, [5.75, 11.6]));
      c.save(); from(454, 1046, 0, 0.8, 0.8, 266, 396); put('feet'); c.restore();
      about(454, 1030, 1.4 * turns(t, 8), 1, 1); put('up'); c.restore(); return;
    }
    x = track(FLYX, t); y = track(FLYY, t) + 4 * sin((t - 5.75) * 7) * Math.max(0, Math.min(1, (t - 5.75) / 0.5, (11.6 - t) / 0.5));
    d = track(FACE, t); d = (d < 0 ? -1 : 1) * Math.max(Math.abs(d), 0.12); h = 1 - 0.55 * Math.max(0, Math.min(1, (938 - y) / 300));
    shadow(461, 1044, 70 * h, 12 * h);
    c.save(); from(x, y, 6 * (track(FLYX, t + 0.15) - track(FLYX, t - 0.15)) / 20, 0.735 * d, 0.735, 1270, 243); put('fly');
    HUBS.forEach(function (q, i) { c.save(); about(q[0], q[1], 0, blade((t - 5.75) * 5.2 + 0.12 * i), 1); put('s' + i); c.restore(); });
    if (t >= 7.65 - 1e-3 && t < 9.72 - 1e-3) { c.translate(1130, 266); c.scale(1 / 0.735 / d, 1 / 0.735); put('grain'); } // the stolen grain in its beak
    c.restore();
  }
  function show(n) {
    var t = n / FPS;
    paper(SKY, TOP - 2, HORIZON - TOP + 2);
    put('tower'); c.save(); c.translate(86.2, 384.2); c.rotate(6 * PI * t / LOOP); c.translate(-86.2, -384.2); put('blades'); c.restore();
    paper(GROUND, HORIZON, TOP + VIEW - HORIZON + 2); hills();
    shadow(861, 830, 522, 9); put('blocks'); stork(t); boss(t);
    shadow(196, 1047, 156, 17); man(t);
    GRAINS.forEach(function (g) { corn(g[0], g[1]); });
    EATEN.forEach(function (g) { var d = t - g[3]; if (t < g[2] - 1e-3 || d >= -1e-3) corn(g[0], g[1] - (d >= 0 && d < 0.6 ? 9 * Math.abs(sin(PI * d / 0.22)) * exp(-7 * d) : 0)); });
    pigeon(t, PECKS[0], 778, 1052); pigeon(t, PECKS[1], 1084, 1056);
    EATEN.forEach(function (g) { var u = (t - g[4]) / (g[3] - g[4]); if (u >= -1e-3 && u < 1 - 1e-3) corn(262 + (g[0] - 262) * u, 642 + (g[1] - 642) * u * u - 441 * u * (1 - u), 720 * u); });
    thief(t);
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1))), mid;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    U = cv.height / VIEW; A = cv.width / U;
    mid = 703; // the middle of the set, from the wind turbine to the stork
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
  function still() { draw(held ? time : 0); } // at rest: as on the poster, the bucket seen
  function prepare() {
    var x, d, i, g, v;
    lens = document.createElement('canvas'); lens.width = AT.open[6]; lens.height = AT.open[7]; lc = lens.getContext('2d');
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
  (window.lcShows = window.lcShows || {}).feeding = {
    box: box,
    ready: function (done) {
      if (grain) return done();
      im = new Image(); im.onload = function () { if (!grain) prepare(); done(); }; im.src = '/images/feeding/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcFeeding = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

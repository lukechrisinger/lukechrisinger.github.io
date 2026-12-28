/* The thirteenth header picture (2026-12-28): "Stage Fright", a paper theater set played live on one canvas.
   A searchlight stands on a green field, and its light shows what an aeroplane is really like: grey and riveted in the dark,
   round and pink with a red bow in the beam. It finds us looking, backs out until it is all grey, makes sure that nobody saw,
   and dares to go back in. This time all of it: the grey tail snaps in, a small pink fin pops out, and the beam makes room.
   Then it sees that we are still there, and the tail springs out again. A blue dog flies in the light. The man at the wheel
   keeps his eyes closed and never notices. 20 s, and the end meets the beginning.
   Ported from the film's own script (film.py), so all numbers are the film's, in the poster's pixels: 1335 of them are the
   film's height. The colour changes exactly on the beam's left edge: two whole aeroplanes, nose on nose, and the edge cuts both.
   New here: the frame is wider than 16:9, so the towers and the cables go on to its edges; on a very narrow one it moves a little
   to the left, so that the aeroplane still fits in the dark. Empty ground is cropped.
   Picture: /images/fright/pieces.webp, packed by make.py, which also prints AT and CABLES.
   show.js deals this or another film. lcFright.at(s) shows second s and stops there; lcFright.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), main = cv.getContext('2d'), c = main, im, grain;
  var back = document.createElement('canvas'), seam = document.createElement('canvas'); // what never moves; the ink where the colour changes
  var LOOP = 20, FPS = 30, N = LOOP * FPS, TOP = -60, VIEW = 1165; // seconds, positions; the part of the film's height that shows
  var SKY = '#011b90', GROUND = '#058556', BEAM = '#fdec24', PINK = '#fa64a2', GREY = '#9c9fad', WHITE = '#faeade', IRIS = '#21aca7', CREAM = '#fae4be', CABLE = '#fa6e0f', INK = '#181412', SHADE = '#120e0e';
  // the pieces: x, y, w, h in the picture, and their place and size in the frame they were cut from (the poster or a sheet)
  var AT = {
    body: [0, 0, 381, 498, 108, 592, 381, 498], front: [387, 0, 434, 380, 593, 16, 434, 380], lamp: [827, 0, 382, 331, 630, 754, 382, 331],
    propgrey: [1215, 0, 34, 275, 913, 549, 48, 384], wheel: [1255, 0, 319, 260, 141, 696, 319, 260], greyrear: [0, 504, 449, 256, 143, 69, 449, 256],
    proppink: [455, 504, 57, 235, 520, 576, 80, 329], head: [518, 504, 175, 226, 218, 438, 175, 226], dog0: [699, 504, 225, 184, 115, 133, 376, 307],
    dog1: [930, 504, 208, 184, 607, 133, 348, 307], dog2: [1144, 504, 218, 184, 1069, 134, 364, 307], tail: [1368, 504, 115, 155, 415, 750, 149, 201],
    towers: [0, 766, 1640, 153, -530, 742, 1640, 153], greynose: [0, 925, 444, 136, 728, 295, 569, 174], star0: [450, 925, 69, 69, 659, 467, 69, 69],
    ringfront: [525, 925, 209, 65, 199, 640, 209, 65], star1: [740, 925, 65, 64, 822, 398, 65, 64], star2: [811, 925, 66, 64, 966, 483, 66, 64],
    greywing: [883, 925, 324, 61, 688, 430, 415, 78], greyhub: [1213, 925, 55, 49, 909, 707, 77, 69]
  };
  // the cables' middles, every 10 px from x = 990 to 1330; from there on an even wave: crest, half a wave's length, middle, height
  var CABLES = [
    { y: [987.4, 988.1, 989.8, 992.5, 995.8, 999.5, 1002.8, 1005.3, 1006.7, 1007.1, 1006.4, 1004.6, 1001.8, 998, 993.5, 988.6, 983.9, 980, 977, 975, 974, 973.9, 974.6, 976.1, 978.4, 981.5, 985.2, 989.1, 993.1, 996.8, 1000.2, 1003.2, 1005.6, 1007.2, 1008], wave: [1198, 136, 990.95, -17.15] },
    { y: [1014.3, 1015.4, 1017.7, 1021, 1024.9, 1029, 1032.4, 1035.1, 1036.7, 1037.4, 1037, 1035.7, 1033.4, 1030.2, 1026.4, 1022.3, 1018.6, 1015.5, 1013.2, 1011.8, 1011.2, 1011.4, 1012.2, 1013.8, 1016, 1018.7, 1021.7, 1025, 1028.1, 1030.9, 1033.5, 1035.6, 1037.4, 1038.6, 1039.2], wave: [1194, 140, 1025.25, -14.05] }
  ];
  var LEFT = [[-80, 565], [5, 572], [60, 579], [120, 587], [180, 592], [200, 594], [260, 597], [330, 603], [400, 611], [480, 626], [560, 643], [640, 659], [720, 676], [790, 691]]; // the beam's edges: y, x
  var RIGHT = [[-80, 1215], [5, 1188], [60, 1170], [120, 1152], [200, 1129], [400, 1076], [480, 1055], [560, 1032], [640, 1010], [720, 988], [790, 970]];

  /* ---- the play: what, when ---- */
  var DX = [[0, 0], [4.3, 0], [7, -520], [10.5, -520], [12.9, 50], [17.8, 50], [19.4, 0], [20, 0]];
  var DY = [[0, 0], [4.3, 0], [5.6, -14], [7, 0], [10.5, 0], [11.7, -16], [12.9, -50], [17.8, -50], [19.4, 0], [20, 0]];
  var LEAN = [[0, 0], [4.3, 0], [4.9, 2.2], [6.6, 0], [10.5, 0], [10.9, -2.5], [12.7, 0], [18, 0], [18.5, 1.4], [19.4, 0], [20, 0]];
  var SPREAD = [[0, 0], [12.75, 0], [13.1, 46], [13.35, 40], [17.9, 40], [18.6, 0], [20, 0]]; // the beam makes room
  var LID = [[0, 0], [1.7, 1], [1.76, 2], [1.86, 1], [1.92, 0], [3.55, 1], [3.61, 2], [3.71, 1], [3.77, 0], [6.2, 1], [10, 2], [10.22, 1], [10.55, 0], [12.85, 2], [13.3, 0], [14.75, 1], [15.05, 2], [17, 0], [17.45, 1], [17.5, 2], [17.6, 1], [17.65, 0], [19, 1], [19.05, 2], [19.14, 1], [19.2, 0]]; // 0 open, 1 half, 2 shut
  var LOOKX = [[0, -0.66], [2.95, -0.66], [3.1, 0], [4.45, 0], [4.6, 0.8], [7.3, 0.8], [7.45, -0.85], [8.3, -0.85], [8.45, 0.85], [9.2, 0.85], [9.35, 0], [10.5, 0], [10.6, 0.75], [12.7, 0.75], [13.1, -0.66], [16.9, -0.66], [17, 0], [18.3, 0], [18.5, -0.66], [20, -0.66]]; // the bow, us, ahead, left, right, us, the light, the bow, us, the bow
  var LOOKY = [[0, -0.75], [2.95, -0.75], [3.1, 0], [4.45, 0], [4.6, 0.05], [7.3, 0.05], [7.45, 0.1], [10.5, 0.1], [10.6, 0], [12.7, 0], [13.1, -0.75], [16.9, -0.75], [17, 0], [18.3, 0], [18.5, -0.75], [20, -0.75]];
  var PUPIL = [[0, 1], [2.95, 1], [3.1, 0.62], [4.45, 0.62], [4.6, 1], [10.45, 1], [10.6, 1.15], [12.7, 1.15], [13.25, 1.25], [16.9, 1.25], [17, 0.62], [18.3, 0.62], [18.5, 1], [20, 1]];
  var ROLL = [[0, 0], [7.9, 0], [8.5, -180], [10.9, -180], [11.5, -360], [20, -360]], DROP = [[0, 0], [12.95, 0], [13.15, 16], [13.6, 0], [20, 0]]; // the dog
  var BEAT = [0, 1, 1, 0, 2, 2], BOB = [0, -5, -5, 0, 5, 5], BACK = [490, 953, 1430]; // its wings, twelve positions a second
  var SPIN = [[0, 0], [10.6, 0], [13.5, 0.25], [17, 0.85], [18.5, 1], [20, 1]];
  var LASHES = [[-0.93, -1.05, 0.55], [-0.8, -0.9, 0.72], [-0.6, -0.62, 0.9], [-0.34, -0.32, 1], [-0.05, -0.08, 1], [0.24, 0.03, 1], [0.5, 0.3, 0.95]];
  var SNAP = 13, OUT = 18; // the tail goes in, and springs out
  var sin = Math.sin, cos = Math.cos, exp = Math.exp, min = Math.min, max = Math.max, abs = Math.abs, sqrt = Math.sqrt, PI = Math.PI, RAD = PI / 180;
  function ease(u) { return 0.5 - 0.5 * cos(PI * u); }
  function clip(u) { return max(0, min(1, u)); }
  function step(keys, t) { var v = keys[0], i; for (i = 0; i < keys.length && t >= keys[i][0]; i++) v = keys[i]; return v[1]; }
  function track(keys, t) {
    for (var i = 0, a, b; i + 1 < keys.length; i++) {
      a = keys[i]; b = keys[i + 1];
      if (a[0] <= t && t <= b[0]) return a[1] + (b[1] - a[1]) * ease((t - a[0]) / (b[0] - a[0]));
    }
    return keys[keys.length - 1][1];
  }
  function turns(t, n) { return sin(2 * PI * n * t / LOOP); } // n whole turns in the loop
  function sway(t, late) { return turns(t - late, 5) - turns(-late, 5); } // with the wheel, a little later, and 0 at the start
  function greytail(t) { // its length, 1: whole
    var d = t - OUT;
    if (t >= SNAP && t < SNAP + 0.2) return 1 - ease((t - SNAP) / 0.2);
    if (t >= SNAP && t < OUT) return 0;
    return d >= 0 && d < 0.9 ? 1 - exp(-7 * d) * cos(15 * d) * (1 - d / 0.9) : 1;
  }
  function pinkfin(t) {
    var d = t - SNAP - 0.12, k;
    if (d < 0 || t >= OUT) return 0;
    k = max(0.35, 1 - exp(-8 * d) * cos(20 * d));
    return t > OUT - 0.15 ? k * (1 - 0.65 * ease((t - OUT + 0.15) / 0.15)) : k;
  }

  /* ---- drawing, in the poster's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the poster's
  function frame0(x, y) { c.setTransform(U, 0, 0, U, -x * U, -y * U); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round'; }
  function put(n) { var q = AT[n]; c.drawImage(im, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]); }
  function fill(color, rough) { c.fillStyle = color; c.fill(); if (rough) { c.fillStyle = grain; c.fill(); } }
  function oval(x, y, w, h, color) { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * PI); fill(color); }
  function about(x, y, deg, sx, sy) { c.translate(x, y); if (deg) c.rotate(deg * RAD); if (sx) c.scale(sx, sy); c.translate(-x, -y); }
  function path(p, on) { p.forEach(function (q, i) { if (i || on) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); }
  function line(p) { c.beginPath(); path(p); }
  function ink(w) { // the pen is as thick on a stretched piece as anywhere
    var m = c.getTransform(), k = sqrt(abs(m.a * m.d - m.b * m.c)) / U;
    c.strokeStyle = INK;
    if (abs(k - 1) < 1e-3) { c.lineWidth = w; c.stroke(); return; }
    c.setTransform(U, 0, 0, U, 0, 0); c.lineWidth = w; c.stroke(); c.setTransform(m);
  }
  function at(p, y) { // the beam's edge at height y
    for (var i = 1; i < p.length - 1 && p[i][0] < y; i++);
    return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (y - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
  }
  function edge(p, by) { return p.map(function (q) { return [q[1] + (780 - q[0]) / 520 * by, q[0]]; }); }

  function scenery() { // once for every size
    var q = AT.towers, i, x;
    back.width = cv.width; back.height = cv.height; c = back.getContext('2d'); frame0(L, TOP);
    [[SKY, TOP - 2, 895], [GROUND, 895, TOP + VIEW + 2]].forEach(function (p) { c.beginPath(); c.rect(L - 2, p[1], A + 4, p[2] - p[1]); fill(p[0], true); });
    for (i = Math.floor((L - q[4]) / q[6]); q[4] + i * q[6] < R; i++) { c.save(); c.translate(i * q[6], 0); put('towers'); c.restore(); }
    line([[L - 9, 895.5], [R + 9, 895.5]]); ink(4.4);
    CABLES.forEach(function (b) {
      var p = b.y.map(function (y, i) { return [990 + 10 * i, y]; }), w = b.wave;
      for (x = 1336; x < R + 30; x += 6) p.push([x, w[2] + w[3] * cos(PI * (x - w[0]) / w[1])]);
      line(p); ink(29.7); c.strokeStyle = CABLE; c.lineWidth = 20.3; c.stroke();
    });
    oval(289, 1076, 193, 16, SHADE); oval(823, 1073, 221, 17, SHADE);
    c.beginPath(); c.rect(380, 878, 290, 23); fill(GREY); ink(6.1); // the rod from the wheel to the light
    c = main;
  }
  function dog(t, n) {
    var b = Math.floor(n / FPS * 12 + 1e-6) % 6;
    c.save(); c.translate(845 + 4 * turns(t, 5), 575 + 0.6 * BOB[b] + 4 * turns(t, 4) + track(DROP, t));
    c.rotate(track(ROLL, t) * RAD); c.translate(110, 87); c.scale(0.598, 0.598); c.translate(-BACK[BEAT[b]], -437); put('dog' + BEAT[b]); c.restore();
  }
  // one eye for both: e.rx, its half width; e.top and e.low, its edges over u from -1 to 1; the gaze gx, gy
  function eye(e, lid, gx, gy, pupil) {
    var shut = [0, e.half, 1][lid], up = [], low = [], i, u, x, y, k, all;
    function at(u) { return e.top(u) + (e.low(u) - e.top(u)) * shut; }
    for (i = 0; i <= 60; i++) { u = sin((i / 60 - 0.5) * PI); up.push([e.rx * u, e.top(u)]); low.push([e.rx * u, e.low(u)]); }
    c.save(); c.scale(1.06, 1.06); c.beginPath(); path(up); path(low.slice().reverse(), true); c.restore(); fill(e.skin);
    up = up.map(function (p) { return [p[0], at(p[0] / e.rx)]; });
    if (lid < 2) {
      all = function () { c.beginPath(); path(up); path(low.slice().reverse(), true); c.closePath(); };
      all(); fill(WHITE); c.save(); c.clip();
      x = gx * (e.rx - 0.72 * e.iris) * 0.98; y = gy * e.sy * (e.rx - 0.72 * e.iris);
      c.beginPath(); c.arc(x, y, e.iris, 0, 2 * PI); fill(IRIS); ink(4.4);
      x += 7 * gx; y += 10 * gy * e.sy; c.beginPath(); c.arc(x, y, e.pupil * pupil, 0, 2 * PI); fill(INK);
      c.beginPath(); // the star in it
      for (i = 0; i < 32; i++) { k = (i % 8 === 0 ? 1 : i % 8 === 4 ? 0.22 : i % 4 === 2 ? 0.3 : 0.36) * e.pupil * 0.5 * sqrt(pupil); c.lineTo(x + 1 + k * cos(i * PI / 16), y - 5 * e.sy + k * sin(i * PI / 16)); }
      fill(WHITE); c.restore(); all(); ink(e.line);
    } else { line(up); ink(e.line); }
    LASHES.forEach(function (h) { // they ride on the lid and turn down with it
      var b = h[0], a = Math.atan2(-1, (h[1] - b) * 2.2 - (b < -0.7 ? 0.6 : 0)), s = e.lash * h[2], x0 = b * e.rx, y0 = at(b), X = cos(a), Y = sin(a), r;
      if (lid === 1) { X = 0.8 * X + 0.9 * b; Y = 0.8 * Y + 0.25; r = sqrt(X * X + Y * Y); X /= r; Y /= r; s *= 0.8; }
      if (lid === 2) { a = Math.atan2(1, 0.9 * b); X = cos(a); Y = sin(a); }
      line([[x0, y0], [x0 + s * (0.55 * X - 0.1 * Y), y0 + s * (0.55 * Y + 0.1 * X)], [x0 + s * X, y0 + s * Y]]); ink(6.1);
    });
  }
  function round(s) { return function (u) { return s * 66 * sqrt(max(0, 1 - u * u)); }; }
  function almond(h) { return function (u) { return h * (1 - Math.pow(abs(u), 1.9)); }; }
  var PINKEYE = { rx: 66, top: round(-1), low: round(1), skin: PINK, iris: 36, pupil: 26, sy: 1, half: 0.46, line: 6.1, lash: 20 };
  var GREYEYE = { rx: 80, top: almond(-28), low: almond(25), skin: GREY, iris: 25, pupil: 18, sy: 0.25, half: 0.42, line: 7.8, lash: 24 };

  function plane(t, sp, l) {
    var hop = t > SNAP + 0.12 && t < SNAP + 0.6 ? -22 * sin(PI * (t - SNAP - 0.12) / 0.48) : 0, d = t - SNAP - 0.1;
    var dx = track(DX, t), dy = track(DY, t) + 5 * turns(t, 5) + hop, lean = track(LEAN, t) + 0.8 * sway(t, 0.3), sq = d > 0 && d < 0.9 ? 1 - 0.07 * exp(-5 * d) * cos(18 * d) : 1;
    var lid = step(LID, t), gx = track(LOOKX, t), gy = track(LOOKY, t), pupil = track(PUPIL, t), fan = 0.22 + 0.78 * abs(cos(PI / 2 * (8 * t + 18 * track(SPIN, t))));
    var kg = greytail(t), kt = pinkfin(t);
    function here() { c.translate(dx, dy); about(815, 260, lean, sq, 2 - sq); }
    function grey(blind) { // all of it, as it is in the dark; blind: without the eye
      if (kg <= 0.01) return;
      c.save(); if (kg !== 1) about(at(LEFT, 262 + dy) - sp, 0, 0, kg, 1); here();
      c.save(); about(1032, 262, 0, 1, fan); c.translate(1032, 262); c.scale(0.715, 0.715); c.translate(-915, -740); put('propgrey'); c.restore();
      c.save(); c.translate(1032, 262); c.scale(0.715, 0.715); c.translate(-915, -740); put('greyhub'); c.restore();
      c.save(); c.translate(591, 211); c.scale(0.77, 0.783); c.translate(-729, -314); put('greynose');
      c.save(); about(1098, 0, 0, 356 / 408, 1); put('greywing'); c.restore(); c.restore();
      put('greyrear'); line([[592.5, 212], [592.5, 318]]); ink(6.1);
      if (!blind) { c.translate(591, 211); c.scale(0.77, 0.783); c.translate(1131 - 729, 374 - 314); eye(GREYEYE, lid, gx, gy, pupil); }
      c.restore();
    }
    function pink(blind) { // all of it, as it is in the light
      var fin = kt > 0.02, up = fin ? [[601, 210.25], [606, 209]] : [[440, 222], [560, 214], [600, 210.5], [606, 209]], low = fin ? [[572, 317.5], [584, 320], [601, 321.6]] : [[440, 317], [600, 321.5]];
      c.save(); here();
      c.save(); about(1054, 260, 0, 1, fan); c.translate(1054, 260); c.scale(0.715, 0.715); c.translate(-562, -742); put('proppink'); c.restore();
      [[1062, 17], [1040, 19]].forEach(function (h) { oval(h[0], 260, 14, h[1], CREAM); ink(6.1); });
      if (fin) { c.save(); c.translate(606, 264); c.scale(0.56 * kt, 0.77 * (0.6 + 0.4 * kt)); c.translate(-562, -875.5); put('tail'); c.restore(); }
      put('front');
      c.beginPath(); path(up); path([[606, 322]].concat(low.slice().reverse()), true); fill(PINK); // from the painted front on to the beam's edge
      line(up); ink(6.1); line(low); ink(6.1); line([[599, 321], [600, 331], [602.5, 350], [607, 366], [613, 374], [621, 378.5]]); ink(6.1);
      if (!blind) { c.translate(895, 220); eye(PINKEYE, lid, gx, gy, pupil); }
      c.restore();
    }
    function side(x, draw) { c.save(); c.beginPath(); path([[x, -80]].concat(l, [[x, 790]])); c.clip(); draw(); c.restore(); }
    side(min(L, -900) - 9, grey); side(max(R, 1500) + 9, pink);
    if (kt <= 0.02 || kg > 0.02) { // ink on the edge, where the aeroplane crosses it
      var w = Math.ceil(270 * U), h = Math.ceil(540 * U);
      if (seam.width !== w || seam.height !== h) { seam.width = w; seam.height = h; }
      c = seam.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
      frame0(460, -62); grey(true); pink(true); c.globalCompositeOperation = 'source-in'; line(l); ink(6.1);
      c = main; c.drawImage(seam, 460, -62, w / U, h / U);
    }
  }
  function man(t) {
    c.save(); about(300, 1080, 0.45 * sway(t, 0.2)); put('body');
    c.save(); about(303, 665, 1.6 * sway(t, 0.4)); put('head'); c.restore(); put('ringfront');
    c.save(); about(302.24, 825.25, 4 * turns(t, 5)); put('wheel'); c.restore(); c.restore();
  }
  function show(n) {
    var t = n / FPS, turn = turns(t, 5), sp = track(SPREAD, t), l = edge(LEFT, 9 * turn - sp), r = edge(RIGHT, 9 * turn + sp);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.restore();
    c.beginPath(); path(l); path(r.slice().reverse(), true); fill(BEAM, true); line(l); ink(4.4); line(r); ink(4.4);
    [[695, 502.5], [855, 430], [1000, 514]].forEach(function (p, i) {
      c.save(); c.translate(4 * turn, 5 * (sin(2 * PI * (t / 5 + i / 3)) - sin(2 * PI * i / 3)));
      about(p[0], p[1], 7 * (sin(2 * PI * (t / 5 + 0.4 * i)) - sin(0.8 * PI * i))); put('star' + i); c.restore();
    });
    dog(t, n); put('lamp'); plane(t, sp, l); man(t);
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1)));
    if (!w || !h) return;
    w = Math.round(w * d); h = Math.round(h * d);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w; cv.height = h; U = h / VIEW; A = w / U;
      L = 596 - 131 * clip((1980 - A) / 280) - A / 2; R = L + A; // 596: the film's middle; 465: from the grey tail in the dark to the beam
      scenery();
    }
    frame0(L, TOP); show(Math.floor(t * FPS + 1e-6) % N);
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
  function still() { draw(held ? time : 0); } // at rest: as on the poster, half in the light, its eye on the bow
  function prepare() {
    var g = document.createElement('canvas'), x, d, i, v;
    g.width = g.height = 256; x = g.getContext('2d'); d = x.createImageData(256, 256); // the paper's grain
    for (i = 0; i < d.data.length; i += 4) { v = (Math.random() + Math.random() + Math.random() - 1.5) * 8; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0 ? 255 : 0; d.data[i + 3] = Math.abs(v); }
    x.putImageData(d, 0, 0); grain = c.createPattern(g, 'repeat');
  }
  function wire() {
    wired = true;
    if (window.ResizeObserver) new ResizeObserver(function () { if (!on) return; if (calm.matches || held) still(); else draw(Math.max(0, shown) / FPS); }).observe(box);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); else halt(); }).observe(box);
    if (calm.addEventListener) calm.addEventListener('change', function () { if (!on) return; if (calm.matches) { halt(); still(); } else go(); });
  }
  (window.lcShows = window.lcShows || {}).fright = {
    box: box,
    ready: function (done) {
      if (grain) return done();
      im = new Image(); im.onload = function () { if (!grain) prepare(); done(); }; im.src = '/images/fright/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcFright = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

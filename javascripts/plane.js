/* The twelfth header picture (2026-12-27): "Is It Over Yet", a paper theater set played live on one canvas in .mast-show.
   An aeroplane lies in bed under a yellow blanket, and a man with his eyes closed holds an alarm clock. Its one eye follows a
   drone out of the picture and shuts. The clock rings: it is awake at once, finds the sky empty, gets up, runs its propeller and
   wags its tail fin, ready to fly home. Then the next drone comes, and it pulls the blanket up again. The fennec on top sleeps
   through it all. 20 s, and the end meets the beginning.
   Ported from the film's own script (film.py), so all numbers are the film's, in the poster's pixels: 1250 of them are the
   film's height. New here: the frame is wider than 16:9, so the dunes go on at both sides, each time as their own mirror image,
   and the drone flies on to the edge of the frame; on a very narrow one the acacia moves in. The blanket's
   crease fades while the aeroplane is up, at Luke's word: it hung loose there. Empty sky and ground are cropped.
   Picture: /images/plane/pieces.webp, packed by make.py, which also prints AT, BLANKET and SHADOW.
   show.js deals this or another film. lcPlane.at(s) shows second s and stops there; lcPlane.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, grain, lens, lc, dark;
  var LOOP = 20, FPS = 30, N = LOOP * FPS, TOP = 30, VIEW = 1022; // seconds, positions; the part of the film's height that shows
  var SKY = '#027482', GROUND = '#ba84c2', YELLOW = '#fcd22c', CREAM = '#f4dcb4', IRIS = '#27b4a9', INK = '#181412', SHADE = '#120e0e';
  // the pieces: x, y, w, h in the picture, and their place and size on the poster (fennecs and blades: from their own pivot)
  var AT = {
    body: [0, 0, 320, 442, 51, 580.5, 320, 442], fin: [326, 0, 176, 413, 1195, 423, 176, 413], nose: [508, 0, 640, 383, 418, 510.5, 640, 383],
    clock: [1154, 0, 281, 271, 76, 612, 281, 271], ears: [1441, 0, 199, 176, -99.5, -174.14, 199, 176], head: [1646, 0, 137, 167, 161, 430, 137, 167],
    wing: [1789, 0, 402, 163, 725, 685, 402, 163], up: [0, 448, 64, 157, -32, -181.62, 64, 157], low: [70, 448, 64, 157, -32, 24.62, 64, 157],
    acacia: [140, 448, 234, 149, 9.5, 372.5, 234, 149], dunes: [0, 611, 2222, 138, -410, 452, 2222, 138],
    asleep: [0, 755, 199, 127, -99.5, -125.14, 199, 127], sandbag: [205, 755, 270, 124, 347.5, 838.5, 270, 124],
    back: [481, 755, 292, 123, -146, -121.14, 292, 123], open: [779, 755, 173, 113, 493, 599, 173, 113],
    openwhite: [958, 755, 161, 83, 497, 625, 161, 83], ring: [1125, 755, 153, 80, 144.5, 539, 153, 80], half: [1284, 755, 176, 70, 493, 642, 176, 70],
    nearly: [1466, 755, 171, 61, 493, 667, 171, 61], shut: [1643, 755, 170, 61, 493, 667, 170, 61], drone: [1819, 755, 228, 57, 968.5, 116.5, 228, 57],
    lip: [2053, 755, 153, 57, 144.5, 562, 153, 57], halfwhite: [0, 888, 158, 46, 498, 662, 158, 46], hammer: [164, 888, 41, 32, 202, 617, 41, 32],
    nearlywhite: [211, 888, 126, 25, 514, 683, 126, 25], trail: [343, 888, 139, 7, 1200, 158, 139, 7]
  };
  // the blanket's outline and the bed's shadow, x and y by turns, in tenths of a pixel
  var BLANKET = [
    5825,9461,5825,9475,5834,9500,5848,9512,5874,9519,5962,9522,6054,9571,6085,9582,6282,9609,6429,9602,6570,9582,6730,9546,6818,9519,6961,9490,7171,9479,
    7250,9489,7309,9490,7470,9514,7619,9544,7698,9565,7769,9572,7824,9586,7970,9599,8040,9600,8092,9609,8239,9610,8396,9602,8462,9590,8528,9586,8761,9542,
    8851,9530,9001,9524,9300,9559,9474,9591,9532,9598,9594,9612,9770,9629,9839,9630,9890,9639,10059,9644,10100,9639,10211,9639,10350,9620,10416,9616,
    10501,9599,10596,9586,10742,9545,10831,9525,11008,9505,11161,9511,11310,9530,11429,9552,11555,9584,11659,9590,11752,9602,11872,9609,12161,9604,12276,
    9592,12396,9564,12458,9538,12572,9500,12718,9491,12882,9501,13141,9500,13229,9510,13494,9564,13661,9576,13739,9570,13819,9555,13870,9540,13898,9526,
    13935,9494,13951,9459,13952,9419,13944,9384,13902,9325,13889,9298,13875,9244,13869,8958,13849,8826,13801,8669,13766,8574,13716,8404,13702,8280,13678,
    8164,13665,8074,13649,7798,13631,7706,13624,7628,13585,7465,13541,7345,13475,7212,13369,7051,13335,6988,13195,6774,13102,6655,13002,6550,12961,6516,
    12878,6431,12760,6332,12645,6249,12526,6172,12340,6074,12164,6002,12036,5960,11882,5922,11796,5892,11589,5871,11439,5861,11159,5851,10880,5841,10530,
    5820,10231,5790,10081,5769,9878,5731,9809,5741,9781,5739,9619,5700,9488,5680,9426,5660,9246,5619,9121,5602,8949,5572,8829,5561,8731,5559,8648,5539,
    8514,5489,8376,5455,8276,5438,8150,5431,8120,5436,8105,5456,8100,5480,8116,5532,8108,5551,8088,5570,7878,5691,7639,5848,7515,5942,7336,6101,7219,6225,
    7080,6399,6972,6558,6902,6678,6755,6984,6638,7281,6620,7338,6550,7518,6498,7635,6466,7728,6402,7874,6318,8025,6199,8193,6080,8361,6021,8460,5985,8540,
    5942,8686,5880,8990,5859,9142,5848,9341];
  var SHADOW = [
    3400,9540,3420,9550,3460,9559,3660,9636,3740,9661,3820,9678,3900,9687,4340,9700,4500,9702,4820,9695,5260,9699,5820,9691,6180,9690,7340,9723,7900,9711,
    8740,9729,9660,9725,10300,9735,10460,9732,10740,9717,11140,9711,11580,9710,11980,9719,12180,9718,12780,9701,13100,9684,13500,9647,13620,9628,13740,
    9593,13940,9520,13960,9500,13900,9440,3620,9460,3460,9500];
  var CREASE = [6550, 8290, 6500, 8420, 6430, 8570, 6350, 8730, 6260, 8920, 6170, 9080];

  /* ---- the play: what, when ---- */
  function blink(t) { return [[t, 1], [t + 0.07, 3], [t + 0.2, 1], [t + 0.27, 0]]; }
  var LIDS = ['open', 'half', 'nearly', 'shut'];
  var LID = [[0, 0]].concat(blink(1.7), blink(3.95), blink(4.4), [[5, 1], [5.7, 2], [6.2, 3], [9.8, 0]], blink(11.75), blink(13.35), blink(15.2), blink(15.55), blink(16.7), [[18.15, 1], [19.1, 3], [19.2, 1], [19.27, 0]]);
  var LOOKX = [[3.4, -0.98], [3.65, 0], [9.9, 0], [10.2, -1], [11.75, -1], [11.95, -0.75], [12.45, -0.75], [12.7, 0.95], [13.35, 0.95], [13.55, 0], [17.45, 0], [17.6, 1], [20, 1]]; // before: the drone
  var LOOKY = [[0, -1], [3.4, -1], [3.65, 0], [9.9, 0], [10.2, 0.35], [11.75, 0.35], [11.95, -1], [13.35, -1], [13.55, 0], [17.45, 0], [17.6, -1], [20, -1]];
  var PUPIL = [[0, 1], [9.7, 1], [9.8, 0.55], [11.7, 0.55], [12, 0.9], [13.3, 0.9], [13.7, 1.35], [17.45, 1.35], [17.6, 0.6], [18.1, 0.6], [18.6, 1], [20, 1]];
  var RISE = [[0, 0], [13.25, 0], [13.55, -0.07], [14.25, 1.08], [14.65, 1], [17.75, 1], [18.95, -0.03], [19.35, 0], [20, 0]]; // 0: in bed, 1: up
  var WING = [[0, 0], [9.75, 0], [9.9, 9], [10.3, 0], [13.3, 0], [13.6, 7], [14.3, -15], [14.8, -13], [17.75, -13], [18.55, 8], [19.2, 0], [20, 0]];
  var FENNEC = [[0, 'asleep'], [9.85, 'ears'], [11.35, 'asleep'], [14, 'back'], [19.35, 'asleep']];
  var DEEP = [[0, 0.6], [6, 0.6], [6.8, 1.5], [9.3, 1.5], [9.8, 0.5], [20, 0.6]]; // how deep it breathes
  var SPIN = [[0, 0], [6.3, 0], [9.75, 1], [9.8, 1], [11.4, 3], [14.5, 3], [18.35, 8], [20, 8]]; // whole turns of the propeller
  var sin = Math.sin, cos = Math.cos, exp = Math.exp, min = Math.min, max = Math.max, abs = Math.abs, PI = Math.PI, RAD = PI / 180;
  function ease(u) { return 0.5 - 0.5 * cos(PI * u); }
  function clip(u) { return max(0, min(1, u)); }
  function smooth(u) { u = clip(u); return u * u * (3 - 2 * u); }
  function step(keys, t) { var v = keys[0], i; for (i = 0; i < keys.length && t >= keys[i][0]; i++) v = keys[i]; return v[1]; }
  function track(keys, t) {
    for (var i = 0, a, b; i + 1 < keys.length; i++) {
      a = keys[i]; b = keys[i + 1];
      if (a[0] <= t && t <= b[0]) return a[1] + (b[1] - a[1]) * ease((t - a[0]) / (b[0] - a[0]));
    }
    return keys[keys.length - 1][1];
  }
  function turns(t, n) { return sin(2 * PI * n * t / LOOP); } // n whole turns in the loop
  function during(t, a, b, f) { return clip(min((t - a) / f, (b - t) / f)); }

  /* ---- drawing, in the poster's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the poster's
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function put(n, from) { var q = AT[n]; c.drawImage(from || im, from ? 0 : q[0], from ? 0 : q[1], q[2], q[3], q[4], q[5], q[6], q[7]); }
  function oval(x, y, w, h, color) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * PI); c.fill(); }
  function about(x, y, deg, sx, sy) { c.translate(x, y); if (deg) c.rotate(deg * RAD); if (sx) c.scale(sx, sy); c.translate(-x, -y); }
  function ink(w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); }
  function dunes() { // on to both sides
    var q = AT.dunes, w = q[6], k = Math.floor((L - q[4]) / w), a, b, X = function (v) { return Math.round((q[4] + v - L) * U); };
    for (; q[4] + k * w < R; k++) {
      a = X(k * w); b = X((k + 1) * w);
      c.save(); c.setTransform(k % 2 ? -1 : 1, 0, 0, 1, k % 2 ? b : a, (q[5] - TOP) * U);
      c.drawImage(im, q[0] + 1, q[1] + 0.5, q[2] - 2, q[3] - 1, 0, 0.5 * U, b - a, (q[7] - 1) * U); c.restore();
    }
  }
  function drone(t) {
    var x = -292 * (t < 12 ? t : t - LOOP), y = 3 * turns(t, 3); // from 12 on it is the next one
    c.save(); c.translate(x, 0.6 * y); put('trail'); c.translate(0, 0.4 * y); put('drone'); c.restore();
  }
  function bent(x, y, r, b) { // where a point of the blanket goes when the aeroplane rises (r) and breathes (b)
    var h = clip((960 - y) / 415), w = smooth((1040 - x) / 420) * h * r;
    return [x + 150 * w, y + 75 * w - 7 * b * h * (0.35 + 0.65 * smooth((1400 - x) / 160)), h];
  }
  function trace(p, r, b, lift) { for (var i = 0, q; i < p.length; i += 2) { q = bent(p[i] / 10, p[i + 1] / 10, r, b); c.lineTo(q[0], q[1] - lift * q[2]); } }
  function nose(t, r, hop) {
    var n = LIDS[step(LID, t)], q = AT[n], spin = (track(SPIN, t + 0.02) - track(SPIN, t - 0.02)) / 0.04, k = max(0.07, abs(cos(2 * PI * track(SPIN, t)))), gx, gy, x, y, p;
    c.save(); c.translate(0, (t > 14.5 && t < 18.4 ? 0.9 * sin(15 * PI * t) * clip((spin - 0.9) / 0.8) : 0) - hop);
    about(1010, 900, 6.5 * r + 0.45 * track(DEEP, t) * turns(t - 0.2, 5)); put('nose'); put(n);
    if (n !== 'shut') {
      gx = t < 3.4 ? max(-1, min(1, (503 - 292 * t) / 500)) : track(LOOKX, t); gy = track(LOOKY, t); q = AT[n + 'white']; x = 578 + 38 * gx - q[4]; y = 667 + 15 * gy - q[5];
      lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, lens.width, lens.height); // the iris shows only where the eye is white
      [[x, y, 32.6, INK], [x, y, 29.3, IRIS], [x + 8.5 * gx, y + 6 * gy, 14.4 * track(PUPIL, t), INK]].forEach(function (d) { lc.fillStyle = d[3]; lc.beginPath(); lc.arc(d[0], d[1], d[2], 0, 2 * PI); lc.fill(); });
      lc.globalCompositeOperation = 'destination-in'; lc.drawImage(im, q[0], q[1], q[2], q[3], 0, 0, q[6], q[7]);
      c.drawImage(lens, 0, 0, q[6], q[7], q[4], q[5], q[6], q[7]);
    }
    p = c.getTransform(); c.restore();
    return function () { // the propeller, later, in front of the sandbag
      c.save(); c.setTransform(p); c.translate(416.5, 701); c.save(); c.scale(1, k); put('up'); put('low'); c.restore();
      oval(0, 0, 29.2, 29.2, INK); oval(0, 0, 25.4, 25.4, CREAM); c.restore();
    };
  }
  function fennec(t, y) {
    var n = step(FENNEC, t), h = 1 + 0.016 * turns(t, 5), hop = 0, w;
    FENNEC.slice(1).forEach(function (k) { // it ducks before it changes, and settles after; on and off its back it hops
      var d = t - k[0];
      if (d > -0.18 && d < 0) h *= 1 - 0.13 * ease((d + 0.18) / 0.18); else if (d >= 0 && d < 0.6) h *= 1 + 0.12 * exp(-6 * d) * cos(d * 16);
      if ((k[1] === 'back' || k[0] > 19) && d > -0.05 && d < 0.33) hop = 46 * sin(PI * (d + 0.05) / 0.38);
    });
    w = 1 + (1 - h) * 0.4;
    c.save(); c.translate(n === 'back' ? 1087.5 : 1081.5, y - hop); if (n === 'back') c.rotate(3 * RAD); c.scale(w, h); put(n); c.restore();
  }
  function bed(t) {
    var r = track(RISE, t), b = track(DEEP, t) * turns(t - 0.1, 5), hop = t > 9.8 && t < 10.1 ? 16 * sin(PI * (t - 9.8) / 0.3) : 0, up = 0.35 * hop, slow = turns(t, 5), i, propeller, q;
    c.fillStyle = INK; c.beginPath(); for (i = 0; i < SHADOW.length; i += 2) c.lineTo(SHADOW[i] / 10, SHADOW[i + 1] / 10); c.fill();
    c.save(); about(1285, 800, 1.1 * slow + 5 * during(t, 14.7, 17.5, 0.4) * sin(3.2 * PI * (t - 14.7)) + 3 * during(t, 9.8, 10.3, 0.12)); put('fin'); c.restore();
    propeller = nose(t, r, hop);
    c.beginPath(); trace(BLANKET, r, b, up); c.closePath(); c.fillStyle = YELLOW; c.fill(); c.fillStyle = grain; c.fill(); ink(3.9);
    c.globalAlpha = clip(1 - r / 0.3); c.beginPath(); trace(CREASE, r, b, 0); ink(3.5); c.globalAlpha = 1; // it starts at the sandbag; once the blanket has left that, it goes
    c.save(); about(480, 950, 0, 1 + 0.004 * slow + 0.012 * hop / 16, 1 - 0.006 * slow - 0.03 * hop / 16 + 0.035 * r); put('sandbag'); c.restore();
    propeller();
    q = bent(1060, 780, r, b);
    c.save(); c.translate(q[0] - 1060 + 34 * r, q[1] - 780 + 16 * r - 0.4 * hop); about(1100, 798, track(WING, t) + 0.8 * slow);
    c.translate(-2, 7); put('wing', dark); c.translate(2, -7); put('wing'); c.restore();
    fennec(t, 34 + bent(1081, 585, r, b)[1] - up);
  }
  function man(t) {
    var ring = during(t, 9.5, 11.05, 0.12), w = ring * sin(15 * PI * t + 0.6), j = Math.floor(t * 10 + 1e-6) % 2;
    oval(135, 1017, 146, 14, SHADE);
    c.save(); c.translate(-70, 0); about(212, 1005, 0.45 * turns(t, 5)); c.translate(1.3 * w, 0); put('body'); put('ring');
    c.save(); about(226, 578, 1.5 * turns(t - 0.4, 5) + 0.8 * w); put('head'); c.restore(); put('lip');
    c.save(); about(216, 800, 0.35 * turns(t - 0.25, 5)); about(216, 763, 2 * w); c.translate(1.6 * w, 1.2 * abs(w));
    c.save(); about(217.5, 650, 30 * w); put('hammer'); c.restore(); put('clock'); c.restore();
    if (ring > 0.5) { // the marks of the ringing
      c.beginPath();
      [-1, 1].forEach(function (s) {
        (j ? [-22, 8, 38] : [-8, 22, 52]).forEach(function (d) { var x = s * cos(d * RAD), y = -sin(d * RAD), e = j ? 60 : 56; c.moveTo(216 + s * 51 + 42 * x, 645 + 42 * y); c.lineTo(216 + s * 51 + e * x, 645 + e * y); });
      });
      ink(3.9);
    }
    c.restore();
  }
  function show(n) {
    var t = n / FPS, x = -262 + max(0, L + 256);
    paper(SKY, TOP - 2, 550 - TOP + 2); drone(t); paper(GROUND, 588, TOP + VIEW - 588 + 2); dunes();
    oval(89 + x, 517, 62, 5.5, SHADE); c.save(); c.translate(x, 0); about(104, 516, 0.5 * turns(t, 2)); put('acacia'); c.restore();
    bed(t); man(t);
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1)));
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    U = cv.height / VIEW; A = cv.width / U;
    L = 573 + 112 * clip((1735 - A) / 250) - A / 2; R = L + A; // 573: the middle of the set, from the acacia to the blanket's end; 685: without the acacia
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
  function still() { draw(held ? time : 0); } // at rest: as on the poster, its eye on the drone
  function prepare() {
    var q = AT.wing, x, d, i, g, v;
    lens = document.createElement('canvas'); lens.width = AT.openwhite[6]; lens.height = AT.openwhite[7]; lc = lens.getContext('2d');
    dark = document.createElement('canvas'); dark.width = q[2]; dark.height = q[3]; x = dark.getContext('2d'); // the wing's shadow: the wing, all ink
    x.drawImage(im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); x.globalCompositeOperation = 'source-in'; x.fillStyle = INK; x.fillRect(0, 0, q[2], q[3]);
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
  (window.lcShows = window.lcShows || {}).plane = {
    ready: function (done) {
      if (grain) return done();
      im = new Image(); im.onload = function () { if (!grain) prepare(); done(); }; im.src = '/images/plane/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcPlane = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

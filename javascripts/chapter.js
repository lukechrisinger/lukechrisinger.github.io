/* The eleventh header picture (2026-12-27): "One More Chapter", a paper theater set played live on one canvas in .mast-show.
   A tank lies in a hammock by the river, and a man with his eyes closed reads it a bedtime story. Its one eye follows in the
   book, droops, opens wide when he turns a page, looks at us, and shuts at last. He falls silent and turns one more page: it is
   awake at once and hops, and the toucan on the rope tips over and sleeps on upside down. 20 s, and the end meets the beginning.
   Ported from the film's own script (film.py), so all numbers are the film's, in the poster's pixels: 1250 of them are the
   film's height. New here: the frame is wider than 16:9, so the forest and the shore go on at both sides, each time as their
   own mirror image, and the riverboat, still once round in every loop, sails the faster the wider the frame is. The bare ground
   is cropped. Picture: /images/chapter/pieces.webp, packed by make.py, which also prints AT.
   show.js deals this or another film. lcChapter.at(s) shows second s and stops there; lcChapter.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, grain, lens, lc;
  var LOOP = 20, FPS = 30, N = LOOP * FPS, TOP = 1, VIEW = 1087; // seconds, positions; the part of the film's height that shows (the crowns end at 0)
  var SKY = '#1134c5', RIVER = '#29b7c5', GROUND = '#fdda27', SHADE = '#120e0e', INK = '#181412', CREAM = '#f8e0b0', IRIS = '#2babba';
  // the pieces: x, y, w, h in the picture, and their place and size on the poster (boat and toucans: in their own frame)
  var AT = {
    trunkR: [0, 0, 108, 704, 1251, 235, 108, 704], trunkL: [114, 0, 104, 701, 418, 235, 104, 701], body: [224, 0, 344, 476, 74, 588, 344, 476],
    crawler: [574, 0, 653, 473, 526, 333, 653, 473], cloth: [1233, 0, 764, 333, 499, 563, 764, 333], crown: [0, 710, 456, 303, 277, 0, 456, 303],
    hangs: [462, 710, 125, 227, 6, 6, 125, 227], book: [593, 710, 300, 219, 101, 646, 300, 219], yawns: [899, 710, 170, 189, 5, 5, 170, 189],
    head: [1075, 710, 147, 184, 185, 449, 147, 184], sleeps: [1228, 710, 162, 182, 5, 5, 162, 182], open: [1396, 710, 263, 158, 576, 395, 263, 158],
    openmask: [1665, 710, 263, 158, 576, 395, 263, 158], half: [1934, 710, 263, 158, 576, 395, 263, 158], halfmask: [0, 1019, 263, 158, 576, 395, 263, 158],
    near: [269, 1019, 263, 158, 576, 395, 263, 158], nearmask: [538, 1019, 263, 158, 576, 395, 263, 158], forest: [0, 1183, 2222, 146, -386, 401, 2222, 146],
    ring: [0, 1335, 168, 102, 168, 557, 168, 102], boat: [174, 1335, 140, 53, 2, 2, 140, 53], shore: [0, 1443, 2222, 16, -386, 772, 2222, 16]
  };

  /* ---- the play: what, when ---- */
  var LID = [[0, 0], [1.6, 1], [1.67, 3], [1.8, 1], [1.87, 0], [3, 1], [3.8, 2], [4.1, 1], [4.62, 0], [5.95, 1], [6.02, 3], [6.15, 1], [6.22, 0], [7.6, 1], [8.6, 2], [9.35, 3], [11.12, 0],
    [12.9, 1], [12.97, 3], [13.1, 1], [13.17, 0], [16.45, 1], [16.52, 3], [16.65, 1], [16.72, 0], [18.9, 1], [18.97, 3], [19.1, 1], [19.17, 0]];
  var LIDS = ['open', 'half', 'near'];
  var LOOKX = [[0, -1], [5.1, -1], [5.3, 0.02], [6.7, 0.02], [6.9, -1], [15, -1], [15.2, 1], [15.95, 1], [16.15, 0.02], [17, 0.02], [17.2, -1], [20, -1]]; // the book, us, the book, the toucan, us, the book
  var LOOKY = [[0, 0.85], [5.1, 0.85], [5.3, 0], [6.7, 0], [6.9, 0.85], [15, 0.85], [15.2, 0.62], [15.95, 0.62], [16.15, 0], [17, 0], [17.2, 0.85], [20, 0.85]];
  var PUPIL = [[0, 1], [11.12, 1], [11.13, 0.55], [12.6, 0.55], [14, 1], [20, 1]];
  var READ = [[0, 1], [9.6, 1], [10, 0], [11.7, 0], [12.2, 1], [20, 1]]; // 0: he holds still
  var TURNS = [4.45, 11, 17.45], TURN = 0.7; // when he turns a page, and how long it takes
  var FALL = 11.42, UP = 18; // the toucan tips over; is back up
  var TOUCAN = [[0, 'sleeps'], [5.9, 'yawns'], [7.3, 'sleeps'], [FALL, 'hangs'], [UP, 'sleeps']], CLAW = { sleeps: [93.56, 165.65], yawns: [99.23, 172.94], hangs: [62.58, 24.36] };
  var MOUTH = [0, 1, 2, 1, 0, 2, 1, 0, 0, 1, 2, 0, 1, 1, 0, 2, 0, 1, 0, 0]; // shut, half open, open
  var sin = Math.sin, cos = Math.cos, exp = Math.exp, min = Math.min, max = Math.max, PI = Math.PI, RAD = PI / 180;
  function ease(u) { return 0.5 - 0.5 * cos(PI * u); }
  function step(keys, t) { var v = keys[0], i; for (i = 0; i < keys.length && t >= keys[i][0]; i++) v = keys[i]; return v[1]; }
  function track(keys, t) {
    for (var i = 0, a, b; i + 1 < keys.length; i++) {
      a = keys[i]; b = keys[i + 1];
      if (a[0] <= t && t <= b[0]) return a[1] + (b[1] - a[1]) * ease((t - a[0]) / (b[0] - a[0]));
    }
    return keys[keys.length - 1][1];
  }
  function turns(t, n) { return sin(2 * PI * n * t / LOOP); } // n whole turns in the loop
  function reads(t) { return track(READ, (t + LOOP) % LOOP); }
  function nod(t) { return turns(t, 10) * reads(t); }
  function hop(t) {
    var h = 0;
    [[11.12, 0.3, 17], [FALL, 0.2, 6]].forEach(function (k) { var u = (t - k[0]) / k[1]; if (u >= 0 && u < 1) h = k[2] * 4 * u * (1 - u); });
    return h;
  }

  /* ---- drawing, in the poster's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the poster's
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function put(n) { var q = AT[n]; c.drawImage(im, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]); }
  function oval(x, y, w, h, color) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * PI); c.fill(); }
  function about(x, y, deg, sx, sy) { c.translate(x, y); if (deg) c.rotate(deg * RAD); c.scale(sx, sy); c.translate(-x, -y); }
  function ink(w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); }
  function rope(p, w) { c.beginPath(); p.forEach(function (q) { c.lineTo(q[0], q[1]); }); ink(w); }
  function bow(a, m, b, w) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); ink(w); }
  function band(n) { // forest and shore, on to both sides
    var q = AT[n], w = q[6], k = Math.floor((L - q[4]) / w), a, b, X = function (v) { return Math.round((q[4] + v - L) * U); };
    for (; q[4] + k * w < R; k++) {
      a = X(k * w); b = X((k + 1) * w);
      c.save(); c.setTransform(k % 2 ? -1 : 1, 0, 0, 1, k % 2 ? b : a, (q[5] - TOP) * U);
      c.drawImage(im, q[0] + 1, q[1] + 0.5, q[2] - 2, q[3] - 1, 0, 0.5 * U, b - a, (q[7] - 1) * U); c.restore();
    }
  }
  function boat(t) {
    var way = max(2412, A + 190), from = -551 - (way - 2412) / 2;
    c.save(); c.translate(from + (-351 - from + way * t / LOOP) % way, 496 + 1.6 * turns(t, 9)); put('boat'); c.restore();
  }
  function eye(t, lid) {
    var n = LIDS[lid], q = AT[n], p, gx, gy, x, y;
    if (!n) return; // the crawler is packed with its eye shut
    gx = track(LOOKX, t); gy = track(LOOKY, t); x = 708 + gx * (gx > 0 ? 47 : 51) - q[4]; y = 482 + gy * 20 - q[5];
    put(n);
    lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, q[6], q[7]); // the iris shows only where the eye is white
    [[x, y, 31.5, INK], [x, y, 27.9, IRIS], [x + gx * 8, y + gy * 13, 16.5 * track(PUPIL, t), INK]].forEach(function (d) { lc.fillStyle = d[3]; lc.beginPath(); lc.arc(d[0], d[1], d[2], 0, 2 * PI); lc.fill(); });
    lc.globalCompositeOperation = 'destination-in'; p = AT[n + 'mask']; lc.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, q[6], q[7]);
    c.drawImage(lens, q[4], q[5], q[6], q[7]);
  }
  function cloth(s, k, rx, ry) { // its tips are tied and stay, the rest swings with the crawler: line by line, more and more of the turn
    var a = Math.floor((561 - TOP) * U), z = Math.ceil((667 - TOP) * U), y0, y1, u, w, p, q, d, e, f;
    for (; a <= z; a += 2) {
      y0 = TOP + a / U; y1 = a + 2 > z ? 960 : TOP + (a + 2) / U;
      u = max(0, min(1, ((a + 2 > z ? y0 : (y0 + y1) / 2) - 572) / 95)); w = u * u * (3 - 2 * u);
      p = 1 - w * (k - 1); q = w * s; d = p * p + q * q; e = w * rx; f = w * ry;
      c.save(); c.beginPath(); c.rect(420, y0, 920, y1 - y0); c.clip();
      c.transform(p / d, q / d, -q / d, p / d, (p * e - q * f) / d, (q * e + p * f) / d); put('cloth'); c.restore();
    }
  }
  function toucan(t, x, y, sway) {
    var n = step(TOUCAN, t), h = 1 + 0.014 * turns(t, 7), r = 1.2 * sway, d;
    if (n === 'yawns') h *= 1 + 0.03 * sin(PI * (t - 5.9) / 1.4);
    [5.9, 7.3].forEach(function (a) { // it ducks before it changes, and settles after
      var d = t - a;
      if (d > -0.12 && d < 0) h *= 1 - 0.08 * (d + 0.12) / 0.12; else if (d >= 0 && d < 0.4) h *= 1 - 0.08 * exp(-10 * d) * cos(d * 18);
    });
    [FALL, UP].forEach(function (a) { // over the rope: flat, the other drawing, long again
      var d = t - a;
      if (d > -0.12 && d < 0) h *= 1 - 0.82 * ease((d + 0.12) / 0.12); else if (d >= 0 && d < 0.12) h *= 0.18 + 0.82 * ease(d / 0.12);
    });
    if (n === 'hangs') { d = t - FALL; r = 15 * exp(-0.75 * d) * sin(d * 5.2) + 1.5 * sway; }
    c.save(); c.translate(x, y); c.rotate(r * RAD); c.scale(1 + (1 - min(h, 1)) * 0.12, h); c.translate(-CLAW[n][0], -CLAW[n][1]); put(n); c.restore();
  }
  function hammock(t) {
    var sway = turns(t, 5), a = 2.1 * sway * RAD, s = sin(a), k = cos(a), rx = 886 - k * 886 + s * 440, ry = 440 - s * 886 - k * 440, d = t - FALL, q = 1, dip, up = hop(t), b, m, v = 13 / 23;
    function at(x, y) { return [k * x - s * y + rx, s * x + k * y + ry]; } // where the swing takes a point
    dip = d >= 0 && d < 1.6 ? 7 * exp(-4 * d) * sin(d * 17) : 0;
    if (!up && d >= 0 && t < 12.2) q = 1 - 0.05 * exp(-7 * d) * cos(d * 20);
    oval(512, 922, 91, 19, SHADE); oval(1342, 925, 92, 19, SHADE); oval(913 + 7 * sway, 924, 288, 23, SHADE);
    c.save(); c.translate(40, 0);
    put('trunkL'); put('trunkR'); put('crown'); c.save(); c.translate(1780, 0); c.scale(-1, 1); put('crown'); c.restore();
    b = at(860 + (1108 - 860) * (1 + (1 - q) * 0.5), dip - up + 790 + (531 - 790) * q); m = [(1266 + b[0]) / 2 + 4, (494 + b[1]) / 2 + 9];
    bow([1266, 494], m, b, 11.6); // the toucan's rope
    bow([502, 506], [512, 560], at(548, 628), 9.3); bow([1268, 506], [1258, 552], at(1218, 620), 9.3);
    c.save(); c.transform(k, s, -s, k, rx, ry); c.translate(0, dip - up); about(860, 790, 0, 1 + (1 - q) * 0.5, q); put('crawler'); eye(t, step(LID, t)); c.restore();
    cloth(s, k, rx, ry + dip);
    rope([[503, 500], [506, 545], [511, 583]], 9.3); rope([[1269, 500], [1264, 540], [1256, 578]], 9.3);
    toucan(t, (1 - v) * (1 - v) * 1266 + 2 * v * (1 - v) * m[0] + v * v * b[0], (1 - v) * (1 - v) * 494 + 2 * v * (1 - v) * m[1] + v * v * b[1], sway);
    c.restore();
  }
  function page(u) { // the inner half of the leaf leads, its outer edge trails, so it shows its face while it turns
    var l = PI * ease(min(1, u * 1.18)), q = PI * ease(max(0, (u - 0.15) / 0.85)), x = 264 - 101 * cos(q), y = 653 - 22 * sin(q);
    function leaf() { c.beginPath(); c.moveTo(264, 688); c.quadraticCurveTo(264 - 70 * cos(l), 674 - 62 * max(sin(l), sin(q)), x, y); c.lineTo(x, 720); }
    leaf(); c.lineTo(264, 720); c.fillStyle = CREAM; c.fill(); leaf(); ink(4.6);
  }
  function man(t) {
    var late = nod(t - 0.4), book = nod(t - 0.2), pull = 0, m = reads(t) > 0.9 && Math.floor(t * 30 / 52) % 6 !== 4 ? MOUTH[Math.floor(t / 0.1333) % 20] : 0;
    TURNS.forEach(function (a) { pull += exp(-Math.pow((t - a - 0.3) / 0.16, 2)); if (t > a - 0.15 && t < a + TURN + 0.1) m = 0; });
    c.save(); c.translate(-150, 0); oval(232, 1054, 174, 21, SHADE);
    about(232, 1050, 0, 1, 1 + 0.0022 * nod(t)); put('body'); put('ring');
    c.save(); c.translate(258, 628); c.rotate((1.5 * late - 1.2 * pull) * RAD); c.translate(-258, 1.8 * late + 2.5 * pull - 628); put('head');
    if (m) oval(264.5, 611, m > 1 ? 9.5 : 11.5, m > 1 ? 7.4 : 4.6, INK); else rope([[252, 611], [277, 611]], 4.6);
    c.restore();
    c.translate(262, 760); c.rotate(0.5 * book * RAD); c.translate(-262, 2.2 * book - 3 * pull - 760);
    TURNS.forEach(function (a) { if (t >= a && t < a + TURN) page((t - a) / TURN); });
    put('book'); c.restore();
  }
  function show(n) {
    var t = n / FPS;
    paper(SKY, TOP - 2, 500 - TOP + 2); paper(RIVER, 540, 240); paper(GROUND, 780, TOP + VIEW - 780 + 2); band('forest'); band('shore');
    boat(t); hammock(t); man(t);
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1)));
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    U = cv.height / VIEW; A = cv.width / U;
    L = 725 - A / 2; R = 725 + A / 2; // 725: the middle of the set, from the man to the right tree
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
  function still() { draw(held ? time : 0); } // at rest: as on the poster, its eye on the book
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
  (window.lcShows = window.lcShows || {}).chapter = {
    box: box,
    ready: function (done) {
      if (grain) return done();
      im = new Image(); im.onload = function () { if (!grain) prepare(); done(); }; im.src = '/images/chapter/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcChapter = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

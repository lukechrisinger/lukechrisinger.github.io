/* The third header picture (2026-12-26): "The Bomb in the Cabbages", the sixth paper theater set, played live on one canvas
   in .mast-show. A man comes into his cabbage field with a bucket, a pigeon asleep on his helmet; a bomb with one eye comes
   down, waits, lands, and nothing goes off; he waters it until it is an orange tree, and the helmet is his fruit bowl.
   Times, places, gaze, hops and shadows are those of the film script, cabbage_film-v1.py: 36 s, 12 positions a second, loops.
   New here: the frame is wider than 16:9, so the skies, the ground and the curtain are drawn, not pictures, the row of
   cabbages goes on to both edges, the man and the airplanes come in from the frame's own edges, and the empty ground at
   the foot, where the film has its credits, is cropped. Picture: /images/cabbage/pieces.webp, packed by
   site-images/cabbage/make.py. show.js deals this or another film. lcCabbage.at(s) shows second s and stops there;
   lcCabbage.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, sh, grain, under, uc;
  var LOOP = 36, VIEW = 1000, CX = 960; // the film's own pixels (1920x1080); VIEW = how much of its height shows
  var Z = 0.59, FEET = 950, BX = 1110, KB = Z * 1.05, SOIL = FEET - 53 * Z, HOR = FEET - 385 * Z; // strip to film; his soles; the bomb's middle and size; soil; horizon
  var SINK = 25 * KB, FIN = SOIL + SINK - 616 * KB, MX = BX - 398 * Z; // how deep the bomb stands; where the plant leaves the fins; where he stands
  var INK = '#121012', SHADE = 0.3, OFF = 8;
  var SKY = { violet: '#8552c1', hotpink: '#ef4395', lemon: '#fbdf2c' }, RED = '#db3334', GREEN = '#57a32b', PALE = '#f3da93', WATER = '#a7ccea', WHITE = '#f5e5d8', ORANGE = '#f8770a';
  // the pieces: x, y, w, h in the picture, then x, y, w, h in the strip's pixels (printed by make.py)
  var AT = {
    'crown': [0, 0, 405, 444, 50, 137, 810, 887], 'man-1-bucket': [411, 0, 166, 371, 113, 961, 331, 742],
    'man-2-pouring': [583, 0, 178, 369, 67, 964, 356, 737], 'man-3-empty': [767, 0, 156, 366, 95, 969, 312, 732],
    'man-4-helmet-0': [929, 0, 158, 355, 80, 996, 315, 709], 'stem': [0, 450, 30, 350, 551, 312, 60, 700],
    'bomb': [36, 450, 119, 317, 540, 104, 238, 634], 'water': [161, 450, 84, 159, 372, 1334, 168, 318],
    'balloon': [251, 450, 192, 132, 26, 153, 226, 155], 'orange-4': [449, 450, 103, 116, 250, 632, 151, 170],
    'orange-1': [558, 450, 97, 112, 433, 743, 143, 164], 'orange-2': [661, 450, 95, 111, 675, 632, 139, 163],
    'orange-7': [762, 450, 96, 111, 130, 482, 141, 163], 'orange-3': [864, 450, 97, 110, 506, 576, 143, 162],
    'orange-5': [967, 450, 97, 108, 389, 422, 143, 159], 'orange-6': [0, 806, 95, 108, 615, 365, 139, 159],
    'orange-8': [101, 806, 96, 108, 219, 303, 141, 159], 'orange-9': [203, 806, 92, 103, 478, 235, 135, 152],
    'bucket': [301, 806, 71, 87, 5, 1523, 142, 174], 'eye-open': [378, 806, 119, 87, 540, 377, 238, 173],
    'blossom-1': [503, 806, 100, 80, 384, 325, 199, 159], 'blossom-2': [609, 806, 91, 79, 571, 326, 182, 158],
    'man-4-helmet-1': [706, 806, 158, 75, 80, 1221, 315, 150], 'man-4-helmet-2': [870, 806, 158, 75, 80, 1221, 315, 150],
    'man-4-helmet-3': [0, 920, 158, 75, 80, 1221, 315, 150], 'leaf-2': [164, 920, 87, 75, 571, 819, 174, 149],
    'leaf-3': [257, 920, 95, 75, 394, 639, 189, 149], 'leaf-4': [358, 920, 93, 75, 571, 656, 186, 150],
    'leaf-1': [457, 920, 86, 73, 412, 799, 171, 145], 'leaf-5': [549, 920, 90, 73, 404, 489, 179, 145],
    'leaf-6': [645, 920, 90, 73, 571, 489, 180, 145], 'blossom-3': [741, 920, 75, 73, 497, 229, 150, 145],
    'cabbage-2': [822, 920, 92, 71, 674, 1517, 184, 141], 'cabbage-3': [920, 920, 83, 70, 359, 1522, 166, 139],
    'cabbage-1': [1009, 920, 85, 67, 410, 1522, 170, 134], 'airplane': [0, 1001, 104, 61, 140, 94, 158, 93],
    'pigeon': [110, 1001, 73, 57, 216, 873, 145, 113], 'cabbages-roof': [189, 1001, 99, 41, 11, 1170, 110, 46]
  };
  // the eye's lids (polynomials over -1..1, in the strip's pixels)
  var LID = { mid: 658.25, half: 108.75, top: [13.6364, -4.9059, 40.321, -4.592, 421.0434], bot: [-29.0674, 10.4462, -32.4548, -19.948, 536.5231] };

  /* ---- the play: what, when ---- */
  function at(t, list) { var v = list[0][1], i; for (i = 0; i < list.length; i++) if (t >= list[i][0] - 1e-6) v = list[i][1]; return v; }
  function blink(ts, base) {
    var l = base.slice();
    ts.forEach(function (b) { l.push([b, 'half'], [b + 0.17, 'closed'], [b + 0.33, 'half'], [b + 0.5, at(b, base)]); });
    return l.sort(function (p, q) { return p[0] - q[0]; });
  }
  var FALL = 5.7, HANG = 7.5, DROP = 9.35, HIT = 9.65, POUR = 12.7, POURED = 16.1, PINK = 16.9, SPROUT = 18.3, GROWN = 20.9, LEMON = 23.3, CROWN = 24.4, FRUIT = 25, HELM = 27, C1 = 32, C2 = 33.1;
  var TOSS = [[27.7, 7, 1, -205], [28.5, 4, 2, 150], [29.3, 1, 3, 130]], FT = 0.5; // when, which orange, what the helmet holds after, how far it swings round his head
  var SLOT = [0, [202, 1318], [284, 1318], [243, 1270]];
  var SKIES = [[0, 'violet'], [PINK, 'hotpink'], [LEMON, 'lemon']];
  var LIDS = blink([8.75, 12.95, 17.7, 22.3, 24.45, 31.15], [[-9, 'open'], [HIT - 0.02, 'closed'], [10.75, 'half'], [11, 'closed'], [11.35, 'half'], [11.6, 'open'], [14.3, 'half'], [15.6, 'open']]);
  var LOOK = [[-9, -0.9, 1], [HANG + 0.15, -0.9, 1], [HANG + 0.5, 0.95, 0.1], [8.4, -0.9, 1], [11.9, -1, 0], [12.3, 0.95, -0.1], [12.65, -1, 0], [POURED + 0.4, -1, 0.1], [17.3, -0.1, -1], [SPROUT, 0, -1],
    [22.9, -0.95, 0.1], [23.6, 0, -1], [26.6, -0.4, -1], [HELM + 0.3, -1, 0.3], [27.6, -0.7, -1], [28.15, -0.95, 0.4], [28.4, -0.6, -1], [28.95, -0.95, 0.4], [29.2, -0.3, -1], [29.75, -0.9, 1], [30.7, 0, 0]];
  var CAB = [[996, 1], [1203, 2], [1400, 3], [1590, 1], [1782, 2], [655, 3], [465, 2], [275, 1], [85, 3]]; // the first two are the strip's own; the row goes on in row()
  var FOOT = [0, ['man-1-bucket', 272, 288, 980], ['man-2-pouring', 193, 274, 976], ['man-3-empty', 243, 253, 984], ['man-4-helmet-0', 240, 225, 1009]]; // the man, his middle, the pigeon's seat
  var JOINT = [['leaf-1', 912], ['leaf-2', 935], ['leaf-3', 758], ['leaf-4', 772], ['leaf-5', 602], ['leaf-6', 600]]; // where each leaf leaves the stem
  JOINT.forEach(function (j) { j.push(Math.ceil((SPROUT + (GROWN - SPROUT) * (1 - Math.pow((965 - j[1]) / 700, 1 / 1.7))) * 12 - 1e-6) / 12); });
  var sin = Math.sin, PI = Math.PI;
  function ease(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
  function wave(t, s) { return sin(2 * PI * t / s); }
  function step(t, s) { return Math.round((t - s) * 12); }
  function pop(t, s, first) { // a new pose or piece lands: four positions of squash
    var k = step(t, s);
    return k < 0 ? 0 : k === 0 ? first : k === 1 ? (1 + first) / 2 + 0.04 : k === 2 ? 1.05 : k === 3 ? 0.985 : 1;
  }
  function hop(t, s, h, n) { var u = (t - s) / (n || 0.42); return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0; }
  function look(t) {
    var p = LOOK[0], i, q, u;
    for (i = 0; i < LOOK.length; i++) { q = LOOK[i]; if (t < q[0]) { u = ease((t - q[0] + 0.25) / 0.25); return [p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]; } p = q; }
    return [p[1], p[2]];
  }
  function bombAt(t) { // the bomb's tip, lean, stretch
    var u, k, sy, lean = 0;
    if (t < DROP) { u = Math.min((t - FALL) / (HANG - FALL), 1); return [-40 + 430 * (1 - Math.pow(1 - u, 2.2)) + (t > HANG ? 5 * sin((t - HANG) * 2.4) : 0), 5 * sin((t - FALL) * 3.6) * (1 - u) + 1.3 * sin(t * 2.6), 1]; }
    if (t < HIT) { u = (t - DROP) / (HIT - DROP); return [390 + (SOIL + SINK - 390) * u * u, 0, 1.04]; }
    k = step(t, HIT); sy = [0.93, 1.03, 0.985][k] || 1; lean = [0, 2.5, -2, 1.2, -0.6][k] || 0;
    if (t >= SPROUT - 0.35) sy = [0.97, 0.945, 0.945, 0.96, 1.035][step(t, SPROUT - 0.35)] || 1;
    if (t >= CROWN && t < CROWN + 0.3) sy = 0.965;
    if (t > POUR + 0.4 && t < POURED) lean = 0.5 * sin((t - POUR) * 9);
    return [SOIL + SINK, lean, sy];
  }

  /* ---- drawing, in the film's pixels ---- */
  var A = 0, L, R, P = {}, ROW, DECK; // the frame's width, its edges, the drawn sheets' outlines, the cabbages, the curtain's oranges
  function rough(x, s) { return 0.6 * sin(x / 9.1 + s) + 0.5 * sin(x / 5.3 + 2 * s) + 0.4 * sin(x / 15.7 + 3 * s); } // the hand's wobble
  function dice(i) { var v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); } // the same throw every time
  function measure(a) {
    var x, i, w, n, y, top;
    A = a; L = CX - A / 2; R = CX + A / 2;
    P.line = new Path2D(); for (x = L - 24; x <= R + 24; x += 6) P.line.lineTo(x, HOR + rough(x, 1));
    P.ground = new Path2D(P.line); P.ground.lineTo(R + 24, 1400); P.ground.lineTo(L - 24, 1400); P.ground.closePath();
    P.hem = new Path2D(); // the curtain is the tree's crown: a scalloped hem, 0 = its highest point
    for (x = L - 60, i = 0; x < R + 60; x += w, i++) for (w = 130 + 60 * dice(i), n = 0; n <= 24; n++) { y = n / 12 - 1; P.hem.lineTo(x + w * n / 24, Math.max(0, 0.36 * w * Math.sqrt(Math.max(0, 1 - y * y)) + 14 * sin(x / 260))); }
    P.curtain = new Path2D(P.hem); P.curtain.lineTo(R + 400, -1300); P.curtain.lineTo(L - 60, -1300); P.curtain.closePath();
    DECK = []; // oranges on the curtain, in rows, none cut by the hem
    for (n = 0, i = 0, top = -1055; n < 5; n++) for (x = 110 + (n % 2) * 140 - 280 * Math.ceil((110 - L) / 280); x < R + 60; x += 280) {
      i++; DECK.push(['orange-' + (1 + i * 4 % 9), x + 68 * dice(i + 40) - 34, top + n * 205 + 52 * dice(i + 90) - 26, 16 * dice(i + 140) - 8]);
    }
    ROW = CAB.slice();
    for (x = 85 - 190, i = 1; x > L - 60; x -= 190, i++) ROW.push([x, i % 3 + 1]);
    for (x = 1782 + 191, i = 2; x < R + 60; x += 191, i++) ROW.push([x, i % 3 + 1]);
  }
  function M(x, y, deg, sx, sy) { return new DOMMatrix().translateSelf(x, y).rotateSelf(deg || 0).scaleSelf(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy); }
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function oval(x, y, w, h) { if (w > 1) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); } }
  function pic(g, img, n, m, ax, ay, off, alpha) {
    var q = AT[n];
    g.save(); g.globalAlpha = alpha; g.translate(off, off); g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
    g.drawImage(img, q[0], q[1], q[2], q[3], q[4] - ax, q[5] - ay, q[6], q[7]); g.restore();
  }
  function cut(g, y0, y1) { g.beginPath(); g.rect(L - 40, y0, A + 80, y1 - y0); g.clip(); }
  // (ax, ay): the point of the strip that m puts at its own zero; y0, y1: only what lies between these lines is in view
  function lay(n, m, ax, ay, off, y0, y1) {
    c.save(); if (y1 !== undefined) cut(c, y0, y1);
    if (off !== 0) pic(c, sh, n, m, ax, ay, off || OFF, SHADE);
    pic(c, im, n, m, ax, ay, 0, 1); c.restore();
  }
  function mid(n) { var q = AT[n]; return [q[4] + q[6] / 2, q[5] + q[7] - 8]; } // the middle of a piece's foot
  function ball(x, y, r, color, lw) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); }
  function poly(p, u) { return (((p[0] * u + p[1]) * u + p[2]) * u + p[3]) * u + p[4]; }
  function lids(f) { // the opening below a lid that is f of the way down
    var top = [], bot = [], i, u, x, a, b, o = { hole: new Path2D(), top: new Path2D(), bot: new Path2D() };
    for (i = 0; i <= 60; i++) { u = i / 30 - 1; x = LID.mid + u * LID.half; a = poly(LID.top, u); b = poly(LID.bot, u); top.push([x, a + f * (b - a)]); bot.unshift([x, b]); }
    top.forEach(function (p) { o.top.lineTo(p[0], p[1]); o.hole.lineTo(p[0], p[1]); });
    bot.forEach(function (p) { o.bot.lineTo(p[0], p[1]); o.hole.lineTo(p[0], p[1]); });
    o.hole.closePath(); return o;
  }
  var EYE = { open: lids(0), half: lids(0.5), closed: lids(1) };
  function eye(state, l, m) { // l: -1 to 1, left and up are negative; m puts the bomb's own point (657, 733) in place
    var e = EYE[state], x = LID.mid + l[0] * 70, u = l[0] * 70 / LID.half, y = (poly(LID.top, u) + poly(LID.bot, u)) / 2 + l[1] * (30 - 6 * Math.abs(l[0])), j, a, b, v, w;
    if (state === 'open') pic(c, im, 'eye-open', m, 657, 733, 0, 1);
    c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); c.translate(-657, -733);
    if (state === 'half') { c.fillStyle = WHITE; c.fill(e.hole); }
    if (state !== 'closed') {
      c.save(); c.clip(e.hole);
      c.fillStyle = INK; c.beginPath(); c.arc(x, y, 43, 0, 7); c.fill();
      c.fillStyle = ORANGE; c.beginPath(); c.arc(x, y, 38, 0, 7); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(x + l[0] * 9, y + l[1] * 9, 19, 0, 7); c.fill();
      c.restore();
      c.strokeStyle = INK; c.lineWidth = 6; c.stroke(e.bot);
    }
    c.strokeStyle = INK; c.lineWidth = state === 'open' ? 6 : 7; c.stroke(e.top);
    if (state !== 'open') for (c.lineWidth = 6, j = 0; j < 8; j++) { // lashes: up from the half lid, down from the shut one
      u = -1 + 2 * (0.05 + 0.9 * j / 7); a = LID.mid + u * LID.half; w = poly(LID.top, u); b = w + (state === 'half' ? 0.5 : 1) * (poly(LID.bot, u) - w);
      v = (j - 3.5) * 0.13; w = 30 / Math.hypot(v, 1);
      c.beginPath(); c.moveTo(a, b); c.lineTo(a + v * w, b + (state === 'half' ? -w : w)); c.stroke();
    }
    c.restore();
  }

  function sky(t) {
    var p = Math.max(t, 0), i = 0, s, y;
    while (i + 1 < SKIES.length && p >= SKIES[i + 1][0] - 1e-6) i++;
    s = SKIES[i][0];
    if (!s || t - s >= 0.9) return paper(SKY[SKIES[i][1]], 0, VIEW);
    paper(SKY[SKIES[i - 1][1]], 0, VIEW); y = 1080 * ease((t - s) / 0.9); // the next sky slides down in front of the last one
    c.globalAlpha = SHADE; c.fillStyle = '#000'; c.fillRect(L, y, A, 16); c.globalAlpha = 1;
    if (y > 0) paper(SKY[SKIES[i][1]], 0, y);
    if (y > 5) { c.fillStyle = INK; c.fillRect(L, y - 4, A, 4); }
  }
  function beams(t) {
    var s = t < 16.2 ? 1 : t < 16.45 ? 0.45 : 0;
    if (s) [[640, -14, 9, 12, 3.6], [1500, 13, 11, 18, 4.4]].forEach(function (b) {
      var a = b[1] + b[2] * sin(2 * PI * t / b[3] + b[0]);
      c.fillStyle = PALE; c.beginPath(); c.moveTo(b[0], HOR + 60);
      [a - b[4] * s, a + b[4] * s].forEach(function (d) { d *= PI / 180; c.lineTo(b[0] + 1500 * sin(d), HOR + 60 - 1500 * Math.cos(d)); });
      c.fill();
    });
  }
  function balloon(t) { // on its line, until it is let go
    var up = Math.max(0, t - LEMON - 0.5), x = 345 + 6 * wave(t, 9) + up * 22, y = 318 + 7 * wave(t, 6) - 55 * Math.pow(up, 1.7) + hop(t, HIT, 14, 0.6), hx = x - 9.5, hy = y + 68.4, ex = 358, ey = HOR - 112;
    if (y < -260 - (up ? 330 : 0)) return;
    if (up) { ex = hx + 14 * sin(t * 5); ey = hy + Math.min(ey - hy, 330) - 10 * up; }
    c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + ex) / 2 - (up ? 26 * sin(t * 4) : 6), (hy + ey) / 2, ex, ey); c.stroke();
    lay('balloon', M(x, y, 2 * wave(t, 9), 0.95), 112, 221);
  }
  function plant(t, fin) {
    var g = Math.min((t - SPROUT) / (GROWN - SPROUT), 1), down = 700 * Math.pow(1 - g, 1.7), y = fin.f + 6, parts;
    var G = fin.multiply(M(0, 0, t > SPROUT + 0.6 ? 1.1 * sin((t - GROWN) * 2.1) : 0, Z / KB)).translate(0, down + 4);
    parts = [['stem', G, 580, 1003, y]];
    JOINT.forEach(function (j) { if (t >= j[2] - 1e-6) parts.push([j[0], G.translate(-3, j[1] - 1003).scale(pop(t, j[2], 0.35)), 577, j[1], t < j[2] + 0.3 ? y : 1400]); });
    [[577, 452], [577, 452], [574, 345]].forEach(function (a, i) {
      var s = GROWN + 0.1 + i * 0.25;
      if (t >= s) parts.push(['blossom-' + (i + 1), G.translate(a[0] - 580, a[1] - 1003).scale(pop(t, s, 0.3)), a[0], a[1], 1400]);
    });
    // one shadow for the whole plant: its parts throw none on each other
    if (under.width !== cv.width || under.height !== cv.height) { under.width = cv.width; under.height = cv.height; }
    uc.setTransform(1, 0, 0, 1, 0, 0); uc.clearRect(0, 0, under.width, under.height); uc.setTransform(c.getTransform());
    parts.forEach(function (p) { uc.save(); cut(uc, -99, p[4]); pic(uc, sh, p[0], p[1], p[2], p[3], OFF, 1); uc.restore(); });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = SHADE; c.drawImage(under, 0, 0); c.restore();
    parts.forEach(function (p) { lay(p[0], p[1], p[2], p[3], 0, -99, p[4]); });
  }
  function home(i) { var q = AT['orange-' + i]; return [q[4] + q[6] / 2, q[5] + q[7] - 63]; } // the middle of an orange on the tree
  function crown(t, fin) {
    var G = fin.multiply(M(0, 0, 0.55 * wave(t - CROWN, 4) + hop(t, HELM - 0.4, 1.2, 0.3), Z / KB)).scale([0.4, 0.8, 1.05, 0.98][step(t, CROWN)] || 1), i, s, h, f;
    lay('crown', G, 573, 1009);
    for (i = 1; i <= 9; i++) {
      s = FRUIT + (i - 1) * 0.17; h = home(i); f = TOSS.filter(function (q) { return q[1] === i; })[0];
      if (t < s || (f && t >= f[0])) continue;
      lay('orange-' + i, G.translate(h[0] + 4 - 573, h[1] - 86 - 1009).rotate(3 * sin(t * 2.3 + i * 1.7) + (f && f[0] - 0.4 < t ? 9 * sin(t * 26) : 0)).scale(pop(t, s, 0.3)), h[0] + 4, h[1] - 86, 5);
    }
  }
  function soil(t) {
    var i, u, x, y;
    c.lineWidth = 4; c.strokeStyle = INK;
    [[-62, 8], [-46, 10], [-28, 9], [-10, 11], [11, 10], [29, 9], [46, 11], [63, 8]].forEach(function (q, i) {
      y = SOIL + 1 + 2 * sin(i * 2.1);
      c.fillStyle = RED; c.beginPath(); c.ellipse(BX + q[0], y, q[1], q[1] * 0.75, 0, 0, 2 * PI); c.save(); cut(c, 0, y + 0.5); c.beginPath(); c.ellipse(BX + q[0], y, q[1], q[1] * 0.75, 0, 0, 2 * PI); c.fill(); c.restore();
      c.beginPath(); c.ellipse(BX + q[0], y, q[1], q[1] * 0.75, 0, 1.028 * PI, 1.972 * PI); c.stroke();
    });
    [[-52, 11], [-22, 13], [24, 12], [50, 10]].forEach(function (q) { c.beginPath(); c.ellipse(BX + q[0], SOIL + q[1], 6, 4, 0, 1.056 * PI, 1.944 * PI); c.stroke(); });
    for (i = 0, u = t - HIT; i < 8 && u < 1; i++) { // clods
      x = BX + (i - 3.5) * 16 + (i - 3.5) * 92 * u; y = SOIL - (430 + 90 * sin(i * 2.7)) * u + 1150 * u * u;
      if (y < SOIL + 6) ball(x, y, 7 + i % 3, RED, 4.5);
    }
  }
  function water(t) {
    var u = (t - POUR) / 0.34, v = (t - POURED + 0.42) / 0.42, ya = SOIL - 297 * Z, y1 = Math.min(SOIL + 3, ya + 45 + (SOIL - ya - 45) * Math.pow(Math.min(1, Math.max(0, u)), 1.5));
    var y0 = v > 0 ? ya + 20 + (SOIL - ya - 20) * Math.pow(v, 1.5) : -99, j, k, s, a, X = [0, 0.12, 0.35, 0.7, 1], Y = [408, 430, 455, 481, 497];
    if (y1 > y0) {
      lay('water', M(BX, SOIL, 0, Z), 593, 1637, 6, y0, y1);
      c.save(); cut(c, y0, y1); c.translate(BX, SOIL); c.scale(Z, Z); c.translate(-593, -1637); c.strokeStyle = '#dcecf6'; c.lineWidth = 4;
      for (j = 0; j < 5; j++) { // lights running down the stream
        s = (t * 1.5 + j / 5) % 1; c.beginPath();
        for (k = 0; k < 8; k++) { a = Math.min(1, s + k / 100); u = 0; while (u < 3 && a > X[u + 1]) u++; c.lineTo(Y[u] + (Y[u + 1] - Y[u]) * (a - X[u]) / (X[u + 1] - X[u]) + (j % 2) * 13 - 6, 1352 + a * 280); }
        c.stroke();
      }
      c.restore();
    }
    if (t - POUR >= 0.34 && v < 0.9) for (j = 0; j < 6; j++) {
      s = (t * 2.6 + j / 6) % 1;
      ball(BX - 111 * Z + (j - 2.5) * 13 * (1 + s * 1.3), SOIL - 6 - 136 * s * (1 - s) * (0.6 + 0.4 * sin(j * 2)), 7, WATER, 3.5);
    }
  }
  function row(t) { // the blow runs along the cabbages
    ROW.forEach(function (q) {
      var n = 'cabbage-' + q[1], d = Math.abs(q[0] - BX), h = hop(t, HIT + d / 1900, Math.max(16, 62 - d / 22), 0.45), f = mid(n);
      oval(q[0] + 4, SOIL + 5, 47 - h * 0.15, 6);
      lay(n, M(q[0], SOIL + 4 - h, h > 0 ? 7 * sin((t - HIT) * 14) : 0, Z), f[0], f[1]);
    });
  }
  function man(t) {
    var a = 1, b = 5.3, x0 = L - 190, u, x, ph, fade, up, deg, pose, p, st = 1, m, f, h;
    if (t <= a) return;
    u = Math.min((t - a) / (b - a), 1); if (u >= 0.8) u = 0.8 + 0.2 * sin((u - 0.8) / 0.2 * PI / 2);
    x = x0 + (MX - x0) * u; ph = 2 * PI * Math.min(1.5, Math.max(1, (MX - x0) / (MX + 190))) * (t - a); // a longer way in a wide frame: more hops
    fade = Math.min(1, Math.max(0, (b - t) * 2.5));
    up = 11 * Math.abs(sin(ph)) * fade + hop(t, HIT + 0.12, 15, 0.34); deg = 3.2 * sin(ph) * fade;
    pose = t < POUR ? 1 : t < POURED ? 2 : t < HELM ? 3 : 4; p = FOOT[pose];
    [[POUR, 0.9], [POURED, 0.92], [HELM, 0.86]].forEach(function (q) { if (t >= q[0]) st *= pop(t, q[0], q[1]); if (t >= q[0] - 0.1 && t < q[0]) st *= 0.94; });
    TOSS.forEach(function (q) { h = t - q[0] - FT; if (h >= 0 && h < 0.17) st *= 0.965; });
    if (pose !== 2 && t > 5.4) deg += 0.4 * wave(t, 3);
    if (pose === 4) { f = mid('bucket'); oval(MX - 97, FEET - 2, 46, 7); lay('bucket', M(MX - 97, FEET, 0, Z * pop(t, HELM, 0.8)), f[0], f[1]); }
    oval(x + 4, FEET - 1, 112, 9);
    m = M(x, FEET - up, deg, Z, Z * st); lay(p[0], m, p[1], 1693);
    f = TOSS.filter(function (q) { return t >= q[0] + FT; }).length;
    if (pose === 4 && f) lay('man-4-helmet-' + f, m, p[1], 1693, 0);
    h = hop(t, HIT + 0.05, 74, 0.62) + hop(t, HELM - 0.1, 60, 0.5) + hop(t, TOSS[2][0] + FT - 0.05, 16, 0.3) + 4 * Math.abs(sin(ph - 0.6)) * fade;
    lay('pigeon', m.translate(p[2] - p[1], p[3] - 1693).scale(1, 1 / st).translate(0, -h / Z).rotate(h > 5 ? 6 * sin(h / 9) : 0), 288, 980, 5);
  }
  function shelter(x, y) { // drawn whole, as in the film (the strip cuts it off): ribs one behind another, and a door
    var P2 = new Path2D(), i;
    function rib(dx, w, whole) { c.lineWidth = w; c.beginPath(); c.ellipse(180 + dx, 132, 46, 100, 0, PI, whole ? 2 * PI : 1.52 * PI); c.stroke(); }
    P2.ellipse(70, 132, 46, 100, 0, PI, 1.5 * PI); P2.ellipse(180, 132, 46, 100, 0, 1.5 * PI, 2 * PI); P2.closePath();
    for (i = 0; i < 2; i++) {
      c.save(); c.translate(x + (i ? 0 : OFF), y + (i ? 0 : OFF)); c.scale(1.12, 1.12); c.translate(-124, -132);
      if (!i) { c.globalAlpha = SHADE; c.fillStyle = '#000'; c.fill(P2); } else {
        c.fillStyle = '#c1babc'; c.fill(P2); c.fillStyle = grain; c.fill(P2);
        c.strokeStyle = '#5c585a'; c.lineWidth = 2.5;
        [150, 165, 196, 210].forEach(function (q) { var u = (q - 180) / 46; c.beginPath(); c.moveTo(q, 132); c.lineTo(q + 0.8, 143 - 100 * Math.sqrt(1 - u * u)); c.stroke(); });
        c.strokeStyle = INK; [-88, -66, -44, -22].forEach(function (d) { rib(d, 3.6); }); rib(0, 4.6);
        c.lineWidth = 5.6; c.stroke(P2); c.fillStyle = INK; c.fillRect(168, 78, 30, 54);
      }
      c.restore();
    }
  }
  function show(t) {
    if (t >= C2 + 0.2) t -= LOOP; // behind the curtain the evening starts again
    var i, x, h, b, m, fin, f;
    sky(t); beams(t);
    if (t > 2.4 && t < 8.4) for (i = 0; i < 3; i++) { // airplanes, in a V to the right
      x = L - 170 + (t - 2.5) * (A + 646) / 5.9;
      lay('airplane', M(x - (i ? 150 : 0), 128 + [0, -66, 66][i] + 4 * sin(t * 3 + i * 2), 90 + 2.5 * sin(t * 2.2 + i), 0.74), 219, 140);
    }
    balloon(t);
    h = hop(t, HIT + 0.12, 5, 0.3);
    shelter(330, HOR + 3 - h); lay('cabbages-roof', M(352, HOR - 104 - h - hop(t, HIT + 0.16, 34, 0.5)), 66, 1207);
    c.fillStyle = RED; c.fill(P.ground); c.fillStyle = grain; c.fill(P.ground); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(P.line);
    if (t >= FALL) {
      b = bombAt(t); h = t >= HIT;
      m = M(BX, h ? SOIL : b[0], b[1], 1, b[2]).translate(0, h ? SINK : 0).scale(KB); fin = m.translate(-1, -616);
      if (!h) { f = ease((b[0] + 60) / (SOIL + 60)); oval(BX, SOIL + 2, 14 + 52 * f, 3 + 5 * f); }
      if (t >= SPROUT && t < CROWN + 0.17) plant(t, fin); // both stand in the fins
      if (t >= CROWN) crown(t, fin);
      lay('bomb', m, 657, 733, OFF, -999, h ? SOIL + 1 : 1400);
      eye(at(t, LIDS), look(t), m);
      if (h) soil(t);
    }
    if (t >= POUR && t < POURED) water(t);
    row(t); man(t);
    TOSS.forEach(function (q) { // oranges on their way into the helmet
      var u = (t - q[0]) / FT, o = home(q[1]), s = SLOT[q[2]], x0 = BX + (o[0] - 573) * Z, y0 = FIN + (o[1] - 1009) * Z;
      if (u >= 0 && u < 1) lay('orange-' + q[1], M(x0 + (MX + (s[0] - 240) * Z - x0) * u + q[3] * Z * sin(PI * u), y0 + (FEET + (s[1] - 1693) * Z - y0) * Math.pow(u, 1.8), (q[3] < 0 ? -60 : 60) * u, Z * (1 - 0.35 * u)), o[0], o[1]);
    });
  }
  function curtain(t) { // the crown comes down once more
    var u = t < C2 ? ease((t - C1) / (C2 - C1)) : t < C2 + 0.4 ? 1 : 1 - ease((t - C2 - 0.4) / 1.2);
    c.save(); c.translate(0, -80 + 1210 * u); // the hem's place: above the frame, below the frame
    c.save(); c.translate(OFF, OFF); c.globalAlpha = SHADE; c.fillStyle = '#000'; c.fill(P.curtain); c.restore();
    c.fillStyle = GREEN; c.fill(P.curtain); c.fillStyle = grain; c.fill(P.curtain); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(P.hem);
    DECK.forEach(function (o) { var q = AT[o[0]]; lay(o[0], M(o[1], o[2], o[3], 0.78), q[4] + q[6] / 2, q[5] + q[7] / 2, 0); });
    c.restore();
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1))), u;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    u = cv.height / VIEW; if (Math.abs(A - cv.width / u) > 0.5) measure(cv.width / u);
    c.setTransform(u, 0, 0, u, cv.width / 2 - CX * u, 0); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 1;
    show(t);
    if (t >= C1 && t < C2 + 1.6) curtain(t);
  }

  /* ---- the clock ---- */
  var time = 0, last = 0, raf = 0, shown = -1, held = false, seen = true, on = false, wired = false;
  function frame(now) {
    raf = 0;
    time = (time + Math.min(0.2, (now - (last || now)) / 1000)) % LOOP; last = now;
    var p = Math.floor(time * 12);
    if (p !== shown) { shown = p; draw(p / 12); }
    go();
  }
  function go() { if (on && !raf && seen && !held && !calm.matches) raf = requestAnimationFrame(frame); }
  function halt() { cancelAnimationFrame(raf); raf = 0; last = 0; }
  function still() { draw(held ? time : 31); } // at rest: the orange tree, the full helmet, the eye on us
  function prepare() {
    var x, d, i, g;
    sh = document.createElement('canvas'); sh.width = im.naturalWidth; sh.height = im.naturalHeight; x = sh.getContext('2d'); // every piece's shadow: its own shape
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, sh.width, sh.height);
    under = document.createElement('canvas'); uc = under.getContext('2d');
    g = document.createElement('canvas'); g.width = g.height = 256; x = g.getContext('2d'); d = x.createImageData(256, 256); // the paper's grain
    for (i = 0; i < d.data.length; i += 4) { g.v = (Math.random() + Math.random() + Math.random() - 1.5) * 8; d.data[i] = d.data[i + 1] = d.data[i + 2] = g.v > 0 ? 255 : 0; d.data[i + 3] = Math.abs(g.v); }
    x.putImageData(d, 0, 0); grain = c.createPattern(g, 'repeat');
  }
  function wire() {
    wired = true;
    if (window.ResizeObserver) new ResizeObserver(function () { if (!on) return; if (calm.matches || held) still(); else draw(Math.max(0, shown) / 12); }).observe(box);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); else halt(); }).observe(box);
    if (calm.addEventListener) calm.addEventListener('change', function () { if (!on) return; if (calm.matches) { halt(); still(); } else go(); });
  }
  (window.lcShows = window.lcShows || {}).cabbage = {
    box: box,
    ready: function (done) {
      if (sh) return done();
      im = new Image(); im.onload = function () { if (!sh) prepare(); done(); }; im.src = '/images/cabbage/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcCabbage = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

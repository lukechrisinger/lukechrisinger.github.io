/* The tenth header picture (2026-12-27): "Man Overboard", a paper theater set played live on one canvas in .mast-show.
   A man stands in a boat in the desert, where there is no water, and holds out a life ring; a submarine that sails through the
   sand has put up its periscope and looks at the ring. It sees us, dives, passes under the boat as a moving hill, comes up on
   the other side, bumps into the ring, dives again, and on the way back throws the sleeping kangaroo into the air, which goes on
   sleeping on its back. 20 s, and the end meets the beginning.
   Ported from the film's own script (film.py), so all numbers are the film's, in the poster's pixels: 1250 of them are the
   film's height. New here: the frame is wider than 16:9, so the hills go on at both sides, each time as their own mirror image,
   and on a narrow one the lighthouse and the tree move in; the bare sand is cropped. Picture: /images/overboard/pieces.webp,
   packed by make.py, which also prints AT and HOLE.
   show.js deals this or another film. lcOverboard.at(s) shows second s and stops there; lcOverboard.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, grain, lens, lc;
  var LOOP = 20, FPS = 30, N = LOOP * FPS, TOP = 14, VIEW = 1084; // seconds, positions; the part of the film's height that shows
  var SKY = '#c58ee2', SAND = '#f96f2c', SHADE = '#121012', INK = '#181412', HORIZON = 675;
  // the pieces: x, y, w, h in the picture, and their place and size on the poster (iris, kangaroos and periscope: in their own frame)
  var AT = {
    tube: [0, 0, 456, 866, -377, -795, 456, 866], body: [462, 0, 355, 376, 215, 492, 355, 376], yawn: [823, 0, 512, 273, 8, 9, 512, 273],
    ring: [1341, 0, 294, 249, 251, 554, 294, 249], back: [1641, 0, 562, 218, 10, 9, 562, 218], side: [0, 872, 557, 193, 8, 8, 557, 193],
    boat: [563, 872, 657, 190, 46, 794, 657, 190], open: [1226, 872, 266, 189, -366, -718, 266, 189], openmask: [1498, 872, 266, 189, -366, -718, 266, 189],
    half: [1770, 872, 266, 189, -366, -718, 266, 189], halfmask: [0, 1071, 266, 189, -366, -718, 266, 189], near: [272, 1071, 266, 189, -366, -718, 266, 189],
    nearmask: [544, 1071, 266, 189, -366, -718, 266, 189], head: [816, 1071, 132, 183, 334, 354, 132, 183], tree: [954, 1071, 146, 161, 1409, 518, 146, 161],
    bow: [1106, 1071, 657, 160, 46, 824, 657, 160], lighthouse: [1769, 1071, 61, 146, -350, 527, 61, 146], iris: [1836, 1071, 88, 88, -44, -44, 88, 88],
    hills: [0, 1266, 2222, 78, -531, 602, 2222, 78], collar: [0, 1350, 97, 59, 355, 504, 97, 59]
  };
  // the hole in the sand, right and left of the boat: its two edges, [position, x], straight in between. It takes in whatever part of the periscope is passing
  var HOLE = [
    [[[0, 947], [166, 947], [170, 945], [171, 941], [172, 932], [173, 916], [174, 890], [175, 855], [177, 770], [178, 731], [179, 701], [180, 680], [181, 666], [182, 658], [183, 654], [185, 652], [187, 651], [190, 653], [192, 658], [193, 663], [194, 670], [195, 680], [196, 694], [197, 713], [198, 739], [199, 774], [200, 816], [202, 907], [203, 945], [204, 973], [205, 990], [206, 999], [207, 1003], [208, 1005], [499, 1006], [503, 1004], [504, 1001], [505, 994], [506, 980], [507, 956], [508, 919], [509, 873], [511, 773], [512, 732], [513, 700], [514, 679], [515, 666], [516, 658], [517, 654], [519, 652], [521, 654], [522, 658], [523, 667], [524, 682], [525, 708], [526, 743], [527, 786], [528, 831], [529, 872], [530, 904], [531, 925], [532, 937], [533, 943], [534, 946], [537, 947], [600, 947]],
      [[0, 1116], [183, 1117], [186, 1115], [188, 1111], [189, 1107], [191, 1096], [195, 1070], [197, 1063], [199, 1061], [205, 1060], [507, 1060], [509, 1061], [511, 1065], [513, 1076], [516, 1100], [517, 1106], [519, 1114], [521, 1116], [600, 1116]]],
    [[[0, -85], [289, -85], [292, -87], [294, -93], [296, -105], [299, -126], [300, -132], [302, -138], [305, -142], [418, -142], [420, -140], [422, -134], [423, -128], [427, -97], [428, -92], [430, -86], [432, -85], [600, -85]],
      [[0, -31], [283, -30], [284, -28], [285, -24], [286, -14], [287, 4], [288, 32], [289, 71], [291, 166], [292, 210], [293, 246], [294, 273], [295, 292], [296, 304], [297, 313], [298, 318], [300, 323], [302, 324], [304, 323], [306, 319], [307, 313], [308, 303], [309, 285], [310, 259], [311, 223], [313, 138], [314, 99], [315, 69], [316, 49], [317, 37], [318, 31], [319, 29], [325, 27], [404, 27], [407, 28], [408, 30], [409, 34], [410, 45], [411, 63], [412, 92], [413, 132], [415, 223], [416, 261], [417, 290], [418, 307], [419, 317], [420, 321], [421, 321], [422, 318], [423, 311], [424, 296], [425, 272], [426, 235], [427, 188], [429, 83], [430, 39], [431, 7], [432, -13], [433, -23], [434, -28], [435, -30], [438, -31], [600, -31]]]
  ];

  /* ---- the play: what, when ---- */
  var BASE = [1033, -58]; // where the periscope comes up, right and left of the boat
  var DEPTH = [[[0, 0], [4.9, 0], [5.15, -14], [6.75, 830], [17, 830], [17.95, -12], [18.3, 6], [18.6, 0], [20, 0]],
    [[0, 830], [9.65, 830], [10.75, 206], [11.05, 236], [11.35, 228], [11.95, 228], [12.07, 188], [12.4, 234], [12.7, 226], [13.55, 226], [13.72, 208], [14.2, 830], [20, 830]]];
  var HEAP = [[[0, 1], [6.75, 1], [7.15, 0], [16.65, 0], [17, 1], [20, 1]], [[0, 0], [9.25, 0], [9.6, 1], [14.12, 1], [14.5, 0], [20, 0]]]; // the ring of sand around it
  var TILT = [[0, 0], [2.7, 0], [3, 1.2], [4.1, 1.2], [4.5, 0], [11.95, 0], [12.07, -4], [12.6, -1.5], [13.5, -1.5], [13.7, 0], [20, 0]];
  var LID = [[0, 0], [1.66, 1], [1.73, 3], [1.87, 1], [1.94, 0], [3.4, 1], [3.47, 3], [3.6, 1], [3.67, 0], [4.95, 1], [5.75, 2], [6, 3], [10.72, 2], [10.86, 1], [11, 0],
    [12.98, 1], [13.04, 3], [13.15, 1], [13.2, 0], [13.32, 1], [13.38, 3], [13.49, 1], [13.75, 3], [18.05, 2], [18.2, 1], [18.35, 0], [19.5, 1], [19.56, 3], [19.69, 1], [19.75, 0]];
  var LIDS = ['open', 'half', 'near'];
  var LOOKX = [[0, -47], [2.65, -47], [2.83, 2], [4.05, 2], [4.25, -47], [10.9, -60], [11.7, -60], [11.86, -42], [12.72, -42], [12.88, 2], [13.6, 2], [18.72, 2], [18.9, -47], [20, -47]]; // the ring, us, the ring, ahead, the ring close by, us, the ring
  var LOOKY = [[0, 22], [2.65, 22], [2.83, 2], [4.05, 2], [4.25, 22], [10.9, 0], [11.7, 0], [11.86, 25], [12.72, 25], [12.88, 2], [13.6, 2], [18.72, 2], [18.9, 22], [20, 22]];
  var T1 = 14.3, T2 = 16.02, T3 = 16.8; // the moving hill comes back; it hits the kangaroo at T2
  var ROO = [[0, 'side'], [7.55, 'yawn'], [9.05, 'side'], [16.12, 'back'], [19.05, 'side']], PAW = { side: [286.47, 198.1], yawn: [241.26, 279.48], back: [292.22, 224.41] };
  var sin = Math.sin, cos = Math.cos, exp = Math.exp, min = Math.min, max = Math.max, PI = Math.PI, RAD = PI / 180;
  function ease(u) { return 0.5 - 0.5 * cos(PI * u); }
  function even(u) { return u; }
  function step(keys, t) { var v = keys[0], i; for (i = 0; i < keys.length && t >= keys[i][0]; i++) v = keys[i]; return v[1]; }
  function track(keys, t, how) {
    for (var i = 0, a, b; i + 1 < keys.length; i++) {
      a = keys[i]; b = keys[i + 1];
      if (a[0] <= t && t <= b[0]) return a[1] + (b[1] - a[1]) * (how || ease)((t - a[0]) / (b[0] - a[0]));
    }
    return keys[keys.length - 1][1];
  }
  function turns(t, n) { return sin(2 * PI * n * t / LOOP); } // n whole turns in the loop
  function bump(t) { // the submarine under way: x, y and size of the moving hill, or nothing
    var u, g;
    if (t > 6.95 && t < 9.45) {
      u = min(1, (t - 6.95) / 2.4); u = 0.6 * u + 0.4 * ease(u);
      return [1033 - 1091 * u, 853, min(1, (t - 6.95) / 0.25, (9.45 - t) / 0.2)];
    }
    if (t > T1 && t < 16.9) {
      g = min(1, (t - T1) / 0.25, (16.9 - t) / 0.15);
      if (t < T2) { u = (t - T1) / (T2 - T1); u = 0.75 * u + 0.25 * ease(u); return [-58 + 1188 * u, 853 + 205 * ease(max(0, min(1, (u - 0.62) / 0.38))), g]; }
      u = ease(min(1, (t - T2) / (T3 - T2)));
      return [1130 - 97 * u + 70 * sin(PI * u), 1058 - 205 * u, g];
    }
  }
  function wave(b, x, half) { // what the hill does to a thing standing on it: lift, tilt
    var u = b ? (b[0] - x) / half : 0;
    return b ? [17 * exp(-1.3 * u * u) * b[2], -5.2 * u * exp(-1.2 * u * u) * b[2]] : [0, 0];
  }

  /* ---- drawing, in the poster's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the poster's
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function put(n) { var q = AT[n]; c.drawImage(im, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]); }
  function about(x, y, deg) { c.translate(x, y); if (deg) c.rotate(deg * RAD); c.translate(-x, -y); }
  function hung(n, x, y, deg, up) { c.save(); c.translate(0, up || 0); about(x, y, deg); put(n); c.restore(); }
  function moved(n, x) { c.save(); c.translate(x, 0); put(n); c.restore(); }
  function shadow(x, y, w, h) { // an oval, a touch fuller than an ellipse
    if (w < 1 || h < 0.6) return;
    var i, a, f = function (v) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), 0.93); };
    c.fillStyle = SHADE; c.beginPath();
    for (i = 0; i < 80; i++) { a = i * PI / 40; c.lineTo(x + w * f(cos(a)), y + h * f(sin(a))); }
    c.fill();
  }
  function arcs(p, bulge) { // a scalloped line on from where the path is: every stretch swells to its left
    for (var i = 1, a, b; i < p.length; i++) { a = p[i - 1]; b = p[i]; c.quadraticCurveTo((a[0] + b[0]) / 2 + (b[1] - a[1]) * bulge * 2, (a[1] + b[1]) / 2 - (b[0] - a[0]) * bulge * 2, b[0], b[1]); }
  }
  function sandy() { c.closePath(); c.fillStyle = SAND; c.fill(); c.fillStyle = grain; c.fill(); ink(4.6); }
  function ink(w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); }
  function grin(x, y, w, h) { c.beginPath(); c.moveTo(x - w, y + h / 4); c.quadraticCurveTo(x, y - 2 * h, x + w, y - h / 4); ink(3.9); } // a small fold in the sand
  function hills() {
    var q = AT.hills, w = q[6], k = Math.floor((L - q[4]) / w), a, b, X = function (v) { return Math.round((q[4] + v - L) * U); };
    for (; q[4] + k * w < R; k++) {
      a = X(k * w); b = X((k + 1) * w);
      c.save(); c.setTransform(k % 2 ? -1 : 1, 0, 0, 1, k % 2 ? b : a, (q[5] - TOP) * U);
      c.drawImage(im, q[0] + 1, q[1], q[2] - 2, q[3], 0, 0, b - a, q[7] * U); c.restore();
    }
  }
  function eye(t, lid) {
    var n = LIDS[lid], q = AT[n], p = AT.iris, gx, gy, x, y;
    if (!n) return; // the tube is packed with its eye shut
    gx = track(LOOKX, t); gy = track(LOOKY, t); x = -230 + gx - q[4]; y = -618 + gy - q[5];
    put(n);
    lc.globalCompositeOperation = 'copy'; lc.drawImage(im, p[0], p[1], p[2], p[3], x + p[4], y + p[5], p[6], p[7]); // the iris shows only where the eye is white
    lc.globalCompositeOperation = 'source-over'; lc.fillStyle = SHADE; lc.beginPath(); lc.arc(x + gx * 0.255, y + gy * 0.6, 20.3, 0, 2 * PI); lc.fill();
    lc.globalCompositeOperation = 'destination-in'; p = AT[n + 'mask']; lc.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, q[6], q[7]);
    c.drawImage(lens, q[4], q[5], q[6], q[7]);
  }
  var FOOT = (function () { // the lower edge of the ring of sand, rounded: 50 points, [part of the way, y]
    var k = [-12, 4, 11, 14, 11, 4, -1], v = [], o = [], i, j, s, w, g;
    for (i = 0; i < 50; i++) { s = i * 6 / 49; j = min(5, Math.floor(s)); v.push(k[j] + (k[j + 1] - k[j]) * (s - j)); }
    for (i = 0; i < 50; i++) { s = w = 0; for (j = -12; j <= 12; j++) { g = exp(-j * j / 18); w += g; s += g * v[max(0, min(49, i + j))]; } o.push(s / w); }
    return o;
  })();
  function scope(t, n, i) { // i: 0 right of the boat, 1 left of it, where it is turned round
    var h = track(HEAP[i], t), l = track(HOLE[i][0], n, even), r = track(HOLE[i][1], n, even), w = r - l, wide = max(0, min(1, (w - 160) / 300)), mid = (l + r) / 2;
    var B = 862, cy = B - 43 * h, ry = (8 + 7 * wide) * h, d = track(DEPTH[i], t), rim, foot;
    if (h < 0.01) return;
    function low(p) { return [p[0], B - (B - p[1]) * h]; }
    function lip() { c.lineTo(rim[0][0], rim[0][1]); arcs(rim, 0.13); }
    rim = [[l - 16, cy + 1], [l + w * 0.16, cy + ry * 0.75], [l + w * 0.4, cy + ry * 1.25], [l + w * 0.66, cy + ry * 1.1], [l + w * 0.88, cy + ry * 0.6], [r + 15, cy - 3]];
    shadow(mid + 68, 860, max(1, (w / 2 + 104) * (0.4 + 0.6 * h)), 17 * h + 0.5);
    var top = [[l - 108, 861], [l - 92, 842], [l - 56, 822], [l - 27, 806], [l + 4, 797], [l + w * 0.25, 792 - 3 * wide], [l + w * 0.52, 795], [l + w * 0.78, 792 - 2 * wide], [r - 4, 797], [r + 34, 808], [r + 66, 828], [r + 97, 850]].map(low);
    c.beginPath(); c.moveTo(top[0][0], top[0][1]); arcs(top, 0.32);
    foot = [r + 97, r + 70, r + 20, mid, l - 30, l - 75, l - 108];
    FOOT.forEach(function (y, k) { var s = k * 6 / 49, j = min(5, Math.floor(s)); c.lineTo(foot[j] + (foot[j + 1] - foot[j]) * (s - j), B + y * h); });
    sandy();
    c.beginPath(); lip(); c.ellipse(mid, cy, w / 2 + 6, (5 + 8 * wide) * h, 0, 0, PI, true); c.closePath(); c.fillStyle = INK; c.fill(); // the hole
    if (h > 0.5) [[l - 52, 842], [r + 44, 838], [mid + 8, 852]].forEach(function (p) { p = low(p); grin(p[0], p[1], 12, 6); });
    if (d < 825) { // the periscope, seen only above the near lip of the hole
      c.save(); c.beginPath(); c.moveTo(-9e3, -9e3); c.lineTo(-9e3, cy); lip(); c.lineTo(9e3, cy); c.lineTo(9e3, -9e3); c.closePath(); c.clip();
      c.translate(BASE[i], 840 + d); if (i) c.scale(-1, 1);
      c.rotate((track(TILT, t) + (d < 400 ? 0.55 * turns(t, 4) : 0)) * RAD);
      put('tube'); eye(t, step(LID, t)); c.restore();
    }
    c.beginPath(); lip(); ink(4.6);
  }
  function hill(b, t) {
    var x = b[0], y = b[1], g = max(b[2], 0.02), j = 3 * sin(t * 34), z = function (p) { return [x + p[0] * (0.6 + 0.4 * g), y - p[1] * g]; }, p;
    c.beginPath(); p = z([-92, -4]); c.moveTo(p[0], p[1]);
    arcs([[-92, -4], [-66, 20 + j * 0.4], [-24, 41 - j * 0.5], [26, 42 + j * 0.5], [66, 21 - j * 0.4], [92, -4]].map(z), 0.24);
    [[50, -10], [0, -12], [-50, -10]].map(z).forEach(function (q) { c.lineTo(q[0], q[1]); });
    sandy(); grin(x - 22, y - 14 * g, 11, 6 * g); grin(x + 34, y - 10 * g, 10, 5 * g);
  }
  function boat(t, b) {
    var w = wave(b, 375, 330), up = w[0], sway = turns(t, 5);
    shadow(375, 973, 320 - up * 2, 19 - up * 0.3);
    c.save(); c.translate(0, -up - 2.5 * Math.abs(sway)); about(375, 966, 2.3 * sway + w[1]); put('boat');
    c.save(); about(396, 850, 1.1 * (turns(t - 0.22, 5) - sway)); put('body');
    hung('head', 404, 521, -2.6 * turns(t - 0.4, 5) - 0.35 * w[1]); put('collar');
    hung('ring', 404, 679, -1.5 * turns(t - 0.15, 5), -3 * turns(t - 0.1, 5)); c.restore();
    put('bow'); c.restore();
  }
  function roo(t, b) {
    var n = step(ROO, t), y = 1 + 0.02 * turns(t, 6), hop = 0, spin = 0, d, w = b && t < T2 + 0.02 ? wave(b, 1086, 300) : [0, 0];
    [7.55, 9.05, 19.05].forEach(function (a) { // it ducks before it changes, and settles after
      var d = t - a;
      if (d > -0.2 && d < 0) y *= 1 - 0.1 * ease((d + 0.2) / 0.2);
      else if (d >= 0 && d < 0.5) y *= 1 + 0.1 * exp(-6 * d) * cos(d * 16) * (d < 0.05 ? -1 : 1);
    });
    d = t - 19.05; if (d > -0.1 && d < 0.25) hop = 26 * sin(PI * (d + 0.1) / 0.35);
    d = t - 16; // thrown
    if (d > 0 && d < 0.5) hop = 92 * sin(PI * d / 0.5); else if (d >= 0.5 && d < 0.75) hop = 14 * sin(PI * (d - 0.5) / 0.25);
    if (d >= 0.5 && d < 1) y *= 1 - 0.09 * exp(-7 * (d - 0.5)) * cos((d - 0.5) * 16);
    if (d > 0 && d < 0.12) spin = -14 * d / 0.12; else if (d >= 0.12 && d < 0.5) spin = 26 * (1 - (d - 0.12) / 0.38);
    if (n === 'yawn') y *= 1 + 0.03 * sin((t - 7.55) * 2 * PI / 1.5);
    shadow(1086, 1064, 288 - hop * 0.9, 17 - hop * 0.06);
    if (b) hill(b, t);
    c.save(); c.translate(1086, 1072 - hop - w[0] * 1.2); c.rotate((w[1] + spin) * RAD); c.scale(1 + (1 - y) * 0.35, y); c.translate(-PAW[n][0], -PAW[n][1]); put(n); c.restore();
  }
  function show(n) {
    var t = n / FPS, b = bump(t), front = b && b[1] > 960; // in front: on its way to the kangaroo
    paper(SKY, TOP - 2, HORIZON - TOP + 2); paper(SAND, HORIZON, TOP + VIEW - HORIZON + 2); hills();
    moved('lighthouse', max(0, L + 370)); moved('tree', min(0, R - 1575));
    scope(t, n, 0); scope(t, n, 1);
    if (b && !front) hill(b, t);
    boat(t, front ? null : b); roo(t, front ? b : null);
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1)));
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    U = cv.height / VIEW; A = cv.width / U;
    L = 600 - A / 2; R = 600 + A / 2; // 600: the middle of the set, from the lighthouse to the tree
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
  function still() { draw(held ? time : 0); } // at rest: as on the poster, the ring seen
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
  (window.lcShows = window.lcShows || {}).overboard = {
    box: box,
    ready: function (done) {
      if (grain) return done();
      im = new Image(); im.onload = function () { if (!grain) prepare(); done(); }; im.src = '/images/overboard/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcOverboard = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

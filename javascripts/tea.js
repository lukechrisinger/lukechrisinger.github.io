/* The ninth header picture (2026-12-27): "Stay for Tea", a paper theater set played live on one canvas in .mast-show.
   A lost satellite has come down in the desert, and somebody has put a carpet under it and is bringing tea. Its one eye follows
   the small satellite that is still up there until that has set; it droops, sees the tea, sees us, falls asleep. The small one
   rises again on the other side, it wakes, hops, and waves with a wing, and the small one waggles back. A dog sleeps through
   it, on its back from the hop on. 20 s, and the end meets the beginning.
   Ported from the film's own script (tea_film.py), so all numbers are the film's, in the poster's pixels: 1240 of them are the
   film's height. New here: the frame is wider than 16:9, so the dunes go on at both sides, each time as their own mirror image,
   and the small satellite, which left the film at its edge, flies on until it has set behind them and rises behind them again.
   The bare ground is cropped. Picture: /images/tea/pieces.webp, packed by make.py, which also prints AT.
   show.js deals this or another film. lcTea.at(s) shows second s and stops there; lcTea.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, grain, lens, lc;
  var LOOP = 20, FPS = 30, N = LOOP * FPS, TOP = -8, VIEW = 1084; // seconds, positions; the part of the film's height that shows
  var SKY = '#bcd72e', GROUND = '#c48bd4', SHADE = '#120e0e', STEAM = '#fcf4e8', HORIZON = 432;
  // the pieces: x, y, w, h in the picture, and their place and size on the poster (iris, dogs and small satellite: in their own frame)
  var AT = {
    body: [0, 0, 358, 553, 70, 437, 358, 553], drum: [364, 0, 494, 549, 558, 282, 494, 549], wingR: [864, 0, 128, 399, 1031, 402, 128, 399],
    wingL: [998, 0, 125, 397, 452, 405, 125, 397], dish: [1129, 0, 229, 212, 668, 109, 229, 212], open: [1364, 0, 302, 210, 664, 366, 302, 210],
    openmask: [1672, 0, 302, 210, 664, 366, 302, 210], half: [0, 559, 302, 210, 664, 366, 302, 210], halfmask: [308, 559, 302, 210, 664, 366, 302, 210],
    near: [616, 559, 302, 210, 664, 366, 302, 210], nearmask: [924, 559, 302, 210, 664, 366, 302, 210], yawn: [1232, 559, 323, 209, 9, 9, 323, 209],
    head: [1561, 559, 158, 207, 194, 337, 158, 207], back: [1725, 559, 408, 174, 8, 8, 408, 174], carpet: [0, 775, 982, 165, 338, 724, 982, 165],
    palm: [988, 775, 112, 162, 35, 233, 112, 162], tray: [1106, 775, 362, 148, 75, 586, 362, 148], curled: [1474, 775, 356, 147, 8, 9, 356, 147],
    iris: [1836, 775, 96, 96, -48, -48, 96, 96], ship: [1938, 775, 149, 94, 1215, 308, 149, 94], small: [0, 946, 200, 94, 5, 5, 200, 94],
    dunes: [0, 1046, 2204, 85, -401, 352, 2204, 85]
  };

  /* ---- the play: what, when ---- */
  var OUTX = 1922, INX = -520, SPEED = (OUTX - INX) / (LOOP - 6), TOUT = (OUTX - 1222) / SPEED, TIN = TOUT + 6; // the small satellite: out of the film for 6 s
  var LID = [[0, 0], [2.2, 1], [2.26, 3], [2.38, 1], [2.44, 0], [4.5, 1], [6.05, 0], [7.45, 1], [7.51, 3], [7.63, 1], [7.69, 0], [8.35, 1], [8.95, 2], [9.35, 3], [10.45, 2], [10.52, 0], [12.2, 1], [12.26, 3], [12.38, 1], [12.44, 0], [18.3, 1], [18.36, 3], [18.5, 1], [18.56, 0]];
  var LIDS = ['open', 'half', 'near', 'shut'];
  // where it looks: the iris, and the pupil inside it. 'f' follows the small satellite, 'end' stays where that left the film
  var GAZE = [[0, 'f'], [4.35, 'end'], [6.1, [-60, 7, -16, 10]], [7, [2, 0, 0, 0]], [8.2, [0, 10, 0, 12]], [10.5, 'f'], [20, 'f']];
  var HOP0 = 10.75, HOP1 = 11.2;
  var SAD = [[0, 0], [4.3, 0], [5.2, 1], [6, 1], [6.5, 0.35], [7.2, 0.35], [9.3, 1], [10.4, 1], [10.6, 0], [20, 0]];
  var WAVE = [[0, 0], [11.9, 0], [12.2, 5], [12.85, -140], [13.3, -112], [13.75, -148], [14.2, -112], [14.65, -148], [15.1, -112], [15.55, -146], [16.2, -140], [17.1, 4], [17.35, -2], [17.6, 0], [20, 0]];
  var DISH = [[0, 0], [3.9, 6], [5.2, -9], [6.4, -5], [9.3, -10], [10.2, -10], [10.42, 7], [10.6, -6], [10.8, -13], [13.5, -13], [17.5, -3], [20, 0]];
  var DOG = [[0, 'curled'], [5.4, 'yawn'], [7, 'curled'], [11.3, 'back'], [18.6, 'curled']], PAW = { curled: [360.64, 150.88], yawn: [329.36, 213.44], back: [386.4, 174.8] };
  var OFFER = [[0, 0], [1.6, 1], [3.3, 0.1], [5, 1], [6.7, -0.2], [8.4, 0.9], [10.4, -0.5], [12.4, 1], [14.2, 0.1], [16, 1], [18.2, -0.3], [20, 0]];
  var sin = Math.sin, cos = Math.cos, exp = Math.exp, PI = Math.PI, RAD = PI / 180;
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
  function offer(t) { return track(OFFER, (t + LOOP) % LOOP); }
  function arc(x) { return 56 + 0.216 * (Math.hypot(x - 790, 300) - 300); }
  function orbit(t) { // the small satellite: x, y, its tilt. Outside the film it gains speed, so that it has set before it has to rise again
    var x, d, wag = 0, u;
    if (t < TOUT) x = 1222 + SPEED * t;
    else if (t > TIN) x = INX + SPEED * (t - TIN);
    else if (t < TOUT + 3) { d = t - TOUT; x = OUTX + SPEED * d + 60 * d * d; } else { d = TIN - t; x = INX - SPEED * d - 60 * d * d; }
    if (t > 15.7 && t < 17.9) { u = (t - 15.7) / 2.2; wag = 17 * sin(6 * PI * u) * sin(PI * u); }
    return [x, arc(x), Math.atan((arc(x + 5) - arc(x - 5)) / 10) / RAD * 0.55 + wag];
  }
  function look(q, t) {
    if (typeof q !== 'string') return q;
    var u = (orbit(q === 'end' || t < TOUT ? Math.min(t, TOUT - 0.01) : Math.max(t, TIN + 0.01))[0] - 806) / 416, k = Math.tanh(u * 0.95) / Math.tanh(0.95), m = 1 - Math.min(1, Math.abs(u));
    return [56 * k, -21 - 4 * m, 11.5 * k, -15 - 2 * m];
  }
  function gaze(t) {
    var i = 0, a, now, b, u;
    while (i + 1 < GAZE.length && GAZE[i + 1][0] <= t) i++;
    a = GAZE[i][0]; now = look(GAZE[i][1], t);
    if (!i || t - a > 0.2) return now;
    u = ease((t - a) / 0.2); b = look(GAZE[i - 1][1], a);
    return now.map(function (n, j) { return b[j] + (n - b[j]) * u; });
  }
  function hop(t) { // how high, and how tall it stands meanwhile
    var u = (t - HOP0) / (HOP1 - HOP0), d = t - HOP1;
    if (u > 0 && u < 1) return [240 * u * (1 - u), 1 + 0.035 * sin(PI * u)];
    if (t > HOP0 - 0.25 && t <= HOP0) return [0, 1 - 0.05 * ease((t - HOP0 + 0.25) / 0.25)];
    return [0, d >= 0 && d < 0.7 ? 1 - 0.05 * exp(-6 * d) * cos(d * 20) : 1];
  }

  /* ---- drawing, in the poster's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the poster's
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function put(n) { var q = AT[n]; c.drawImage(im, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]); }
  function shadow(x, y, w, h) { c.fillStyle = SHADE; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * PI); c.fill(); }
  function about(x, y, deg, sx, sy) { c.translate(x, y); if (deg) c.rotate(deg * RAD); c.scale(sx, sy); c.translate(-x, -y); }
  function hung(n, x, y, deg) { c.save(); about(x, y, deg, 1, 1); put(n); c.restore(); }
  function dunes() {
    var q = AT.dunes, w = q[6], k = Math.floor((L - q[4]) / w), a, b, X = function (v) { return Math.round((q[4] + v - L) * U); };
    for (; q[4] + k * w < R; k++) {
      a = X(k * w); b = X((k + 1) * w);
      c.save(); c.setTransform(k % 2 ? -1 : 1, 0, 0, 1, k % 2 ? b : a, (q[5] - TOP) * U);
      c.drawImage(im, q[0] + 1, q[1], q[2] - 2, q[3], 0, 0, b - a, q[7] * U); c.restore();
    }
  }
  function eye(t, lid) {
    var n = LIDS[lid], q = AT[n], g, x, y, p = AT.iris;
    if (lid > 2) return; // the drum is packed with its eye shut
    put(n); g = gaze(t); x = 816 + g[0] - q[4]; y = 466 + g[1] - q[5];
    lc.globalCompositeOperation = 'copy'; lc.drawImage(im, p[0], p[1], p[2], p[3], x + p[4], y + p[5], p[6], p[7]); // the iris shows only where the eye is white
    lc.globalCompositeOperation = 'source-over'; lc.fillStyle = SHADE; lc.beginPath(); lc.arc(x + g[2], y + g[3], 19.2, 0, 2 * PI); lc.fill();
    lc.globalCompositeOperation = 'destination-in'; p = AT[n + 'mask']; lc.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, q[6], q[7]);
    c.drawImage(lens, q[4], q[5], q[6], q[7]);
  }
  function guest(t) { // everything on it stands on one matrix, so the joints never open
    var h = hop(t), up = h[0], sad = track(SAD, t);
    shadow(806, 794, 280 * (1 - up * 0.0022), 43 * (1 - up * 0.004));
    c.save(); c.translate(0, -up); about(806, 825, 0, 1 + (1 - h[1]) * 0.5, h[1] * (1 + 0.004 * turns(t, 6)) * (1 - 0.022 * sad));
    hung('wingL', 556, 424, 2.2 * sad + up * 0.16);
    put('drum'); eye(t, step(LID, t));
    hung('dish', 813, 316, track(DISH, t));
    hung('wingR', 1058, 424, track(WAVE, t) - (t < 11.9 ? 2.2 * sad : 0) - up * 0.16);
    c.restore();
  }
  function steam(x, y, ph0, t) { // flat threads over the glasses, rising and curling
    var ph = (t / LOOP * 8 + ph0) % 1, len = 34 * Math.min(1, ph * 3) * Math.min(1, (1 - ph) * 3), base = y - 4 - 30 * ph, i, s;
    if (len < 9) return;
    c.beginPath();
    for (i = 0; i < 24; i++) { s = len * i / 23; c.lineTo(x + 4.2 * sin(s / 7.5 + 2 * PI * (ph * 2 + ph0)), base - s); }
    c.strokeStyle = STEAM; c.lineWidth = 4.2; c.stroke();
  }
  function man(t) {
    var o = offer(t), d = t - HOP1;
    shadow(223, 979, 155, 18.5);
    c.save(); about(233, 976, 0.75 * offer(t - 0.2), 1, 1); put('body'); hung('head', 272, 520, 2.6 * offer(t - 0.4));
    c.translate(1.5 * o, -7 * o + (d >= 0 && d < 0.8 ? 5 * exp(-5 * d) * sin(d * 24) : 0)); put('tray'); // the hop shakes the glasses
    [[187.5, 0], [347, 0.45]].forEach(function (g) { steam(g[0] - 4, 626, g[1], t); steam(g[0] + 6, 626, g[1] + 0.5, t); });
    c.restore();
  }
  function dog(t) {
    var n = step(DOG, t), y = 1 + 0.016 * turns(t, 6), up = 0;
    DOG.slice(1).forEach(function (k) { // it ducks before it changes, and settles after
      var d = t - k[0];
      if (d > -0.2 && d < 0) y *= 1 - 0.1 * ease((d + 0.2) / 0.2);
      else if (d >= 0 && d < 0.5) y *= 1 + 0.1 * exp(-6 * d) * cos(d * 16) * (d < 0.05 ? -1 : 1);
      if ((k[0] === 11.3 || k[0] === 18.6) && d > -0.1 && d < 0.25) up = 24 * sin(PI * (d + 0.1) / 0.35);
    });
    shadow(1018, 1022, 199 - up, 21 - up * 0.12);
    c.save(); c.translate(1183, 1044 - up); c.scale(1 + (1 - y) * 0.3, y); c.translate(-PAW[n][0], -PAW[n][1]); put(n); c.restore();
  }
  function show(n) {
    var t = n / FPS, s = orbit(t);
    paper(SKY, TOP - 2, HORIZON - TOP + 2);
    if (s[0] > L - 130 && s[0] < R + 130) { c.save(); c.translate(s[0], s[1]); c.rotate(s[2] * RAD); c.translate(-104.6, -56.8); put('small'); c.restore(); }
    c.save(); c.translate(88, 14); put('ship'); c.restore();
    paper(GROUND, HORIZON, TOP + VIEW - HORIZON + 2); dunes();
    c.save(); c.translate(-30, 393); c.transform(1, 0, 0.02 * turns(t, 3), 1, 0, 0); c.translate(-75, -393); put('palm'); c.restore();
    put('carpet'); guest(t); man(t); dog(t);
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1)));
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    U = cv.height / VIEW; A = cv.width / U;
    L = 700 - A / 2; R = 700 + A / 2; // 700: the middle of the set, from the palm to the lifted wing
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
  function still() { draw(held ? time : 0); } // at rest: as on the poster, it looks up at the other one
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
  (window.lcShows = window.lcShows || {}).tea = {
    box: box,
    ready: function (done) {
      if (grain) return done();
      im = new Image(); im.onload = function () { if (!grain) prepare(); done(); }; im.src = '/images/tea/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcTea = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

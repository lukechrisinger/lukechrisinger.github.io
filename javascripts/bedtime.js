/* The other header picture (2026-12-26): "The Moon's Bedtime", the fifth paper theater set, played live on one canvas in
   .mast-show. Paper figures, one per pose: a man comes in with a folded blanket and a small dragon, tucks the moon in,
   has his cocoa; the blanket is the curtain; then all are asleep and the hill opens its eye. Times, places, gaze, hops
   and shadows are those of the film script, bedtime_film-v1.py: 32 s, 12 positions a second, loops.
   New here: the frame is wider than 16:9, so the skies, both hills and the curtain are drawn, not pictures, and run on
   sideways (the hills flatter by as much), the two walk in from the frame's own edges, and the empty ground at the foot,
   where the film has its credits, is cropped. Picture: /images/bedtime/pieces.webp, packed by site-images/bedtime/make.py.
   show.js deals this or flower.js. lcBedtime.at(s) shows second s and stops there; lcBedtime.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, sh, grain;
  var LOOP = 32, VIEW = 1010, Z = 0.56, CX = 960, FEET = 962, MAN = 934; // the film's own pixels (1920x1080); VIEW = how much of its height shows
  var INK = '#121012', SHADE = 0.3, OFF = 9;
  var SKY = { pink: '#f7636b', tomato: '#e53d35', purple: '#502476', blue: '#10236e' }, GREEN = '#619f40', TEAL = '#47afa9';
  // the pieces in the picture, at half their size (printed by make.py)
  var AT = {
    'man-2-lifting': [0, 0, 359, 638], 'sleepers': [365, 0, 306, 509], 'man-3-mug': [677, 0, 206, 493], 'man-1-blanket': [0, 644, 232, 491],
    'moon-tucked-in': [238, 644, 335, 346], 'moon': [579, 644, 339, 339], 'hill-eye-half': [0, 1141, 377, 225], 'hill-eye-closed': [383, 1141, 377, 225],
    'hill-eye-open': [0, 1372, 377, 185], 'dragon-1-standing': [383, 1372, 140, 148], 'moon-eye-open': [529, 1372, 247, 143],
    'dragon-2-curled': [782, 1372, 159, 132], 'hill-iris': [947, 1372, 130, 130], 'moon-iris': [0, 1563, 108, 108], 'castle': [114, 1563, 64, 86],
    'moon-eye-half': [184, 1563, 253, 76], 'moon-eye-closed': [443, 1563, 246, 70], 'dragon-3-asleep': [695, 1563, 110, 70],
    'hill-iris-pupil': [811, 1563, 53, 53], 'moon-iris-pupil': [870, 1563, 44, 44]
  };
  // the eyes: where each picture lies from the middle of its moon or hill, and the lids of the open ones (polynomials)
  var EYE = {
    'moon-eye-open': [-239, -200], 'moon-eye-half': [-243, -85], 'moon-eye-closed': [-231, -86],
    'hill-eye-open': [-369, -288], 'hill-eye-half': [-369, -288], 'hill-eye-closed': [-369, -288]
  };
  var LID = {
    moon: { mid: 6.5, half: 229.5, y0: -207, top: [15.178, 6.284, 72.774, -5.126, 88.642], bot: [-23.825, 1.834, -74.731, -2.086, 277.045] },
    hill: { mid: 4, half: 343, y0: -295, top: [1.712, -0.237, 138.607, -6.017, 92.227], bot: [-5.777, -8.712, -118.016, 1.516, 358.176] }
  };

  /* ---- the play: what, when ---- */
  function at(t, L) { var v = L[0][1], i; for (i = 0; i < L.length; i++) if (t >= L[i][0] - 1e-6) v = L[i][1]; return v; }
  function blink(ts, base) {
    var L = base.slice();
    ts.forEach(function (b) { L.push([b, 'half'], [b + 0.17, 'closed'], [b + 0.33, 'half'], [b + 0.5, at(b, base)]); });
    return L.sort(function (p, q) { return p[0] - q[0]; });
  }
  var MOON = blink([0.75, 6.9], [[0, 'open'], [9, 'half'], [10.4, 'closed'], [10.75, 'half'], [11.5, 'closed'], [28, 'open']]);
  var HILL = blink([24.6, 27.9], [[0, 'closed'], [22.4, 'half'], [22.75, 'closed'], [23.1, 'half'], [23.35, 'open']]);
  var SKIES = [[0, 'pink'], [7.6, 'tomato'], [11.8, 'purple'], [28, 'pink']];
  var CURTAIN = [[18, 19.1, 19.5, 20.6], [28.9, 30, 30.4, 31.5]];
  function ease(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
  function wave(t, s) { return Math.sin(2 * Math.PI * t / s); }
  function pop(t, s, first) { // a new pose lands: three positions of squash
    var k = Math.round((t - s) * 12);
    return k === 0 ? first : k === 1 ? (1 + first) / 2 + 0.04 : k === 2 ? 1.05 : k === 3 ? 0.985 : 1;
  }
  function walk(t, a, b, x0, x1, far, rate, lift, tilt) { // a paper figure on a stick: it slides, hops and leans, nothing bends
    if (t >= b) return [x1, 0, 0];
    if (t < a) return null;
    var u = (t - a) / (b - a), fade = Math.min(1, (b - t) * 2.5), ph;
    ph = Math.PI * rate * Math.min(1.5, Math.max(1, Math.abs(x1 - x0) / far)) * (t - a); // a longer way in a wide frame: more hops
    if (u >= 0.8) u = 0.8 + 0.2 * Math.sin((u - 0.8) / 0.2 * Math.PI / 2);
    return [x0 + (x1 - x0) * u, lift * Math.abs(Math.sin(ph)) * fade, tilt * Math.sin(ph) * fade];
  }
  function look(t, L) {
    var p = L[0], i, q, u;
    for (i = 0; i < L.length; i++) { q = L[i]; if (t < q[0]) { u = ease((t - q[0] + 0.33) / 0.33); return [p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]; } p = q; }
    return [p[1], p[2]];
  }

  /* ---- drawing, in the film's pixels ---- */
  var A = 0, L, R, flat, P = {}; // the frame's width, its edges, how much flatter the hills are, the drawn sheets' outlines
  function rough(x, s) { return 0.6 * Math.sin(x / 9.1 + s) + 0.5 * Math.sin(x / 5.3 + 2 * s) + 0.4 * Math.sin(x / 15.7 + 3 * s); } // the hand's wobble
  function hillA(x) { var u = (x - CX) * flat / 960; return 648 + 105 * u * u + rough(x, 1); }
  function hillB(x) { var u = (x - CX) * flat; return 2502 - Math.sqrt(3610000 - u * u) + rough(x, 2); }
  function hem(x) { var u = x / 1920 * 2 * Math.PI; return 46 + 16 * Math.sin(u * 3.5 + 0.6) + 9 * Math.sin(u * 8 + 2) + rough(x, 3); }
  function outline(f) {
    var line = new Path2D(), fill, x;
    for (x = L - 24; x <= R + 24; x += 6) line.lineTo(x, f(x));
    fill = new Path2D(line); fill.lineTo(R + 24, 1400); fill.lineTo(L - 24, 1400); fill.closePath();
    return { line: line, fill: fill };
  }
  function measure(a) {
    A = a; L = CX - A / 2; R = CX + A / 2; flat = Math.min(1, 1920 / A);
    P.a = outline(hillA); P.b = outline(hillB); P.curtain = outline(hem); P.folds = new Path2D();
    for (var n = Math.floor(L / 1920); n * 1920 < R; n++) [[210, 330], [640, 210], [1010, 420], [1420, 240], [1730, 360]].forEach(function (q) {
      for (var i = 0, x = q[0] + n * 1920; i <= 30; i++) P.folds[i ? 'lineTo' : 'moveTo'](x + 5 * Math.sin(i / 7), 120 + i * q[1] / 30);
    });
  }
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function sheet(p, color, off, lw) {
    c.save(); c.translate(off, off); c.globalAlpha = SHADE; c.fillStyle = '#000'; c.fill(p.fill); c.restore();
    c.fillStyle = color; c.fill(p.fill); c.fillStyle = grain; c.fill(p.fill);
    c.strokeStyle = INK; c.lineWidth = lw; c.stroke(p.line);
  }
  // (ax, ay): the point of the piece, in its own pixels, that is put on (x, y); turned and stretched about it
  function lay(name, ax, ay, x, y, deg, sx, sy, z) {
    var q = AT[name], s;
    for (s = 0; s < 2; s++) {
      c.save(); c.globalAlpha = s ? 1 : SHADE; c.translate(x + (s ? 0 : OFF), y + (s ? 0 : OFF)); c.rotate((deg || 0) * Math.PI / 180); c.scale((sx || 1) * (z || Z), (sy || 1) * (z || Z));
      c.drawImage(s ? im : sh, q[0], q[1], q[2], q[3], -ax, -ay, 2 * q[2], 2 * q[3]); c.restore();
    }
  }
  function oval(x, y, w, h) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); }
  function bit(name, x, y) { var q = AT[name]; c.drawImage(im, q[0], q[1], q[2], q[3], x, y, 2 * q[2], 2 * q[3]); }
  function poly(p, u) { return (((p[0] * u + p[1]) * u + p[2]) * u + p[3]) * u + p[4]; }
  function eye(who, state, iris, pupil, x, y, deg) { // iris and pupil: their middles, from the middle of the moon or hill
    var n = who + '-eye-' + state, e = LID[who], top, bot, all, i, u, w;
    c.save(); c.translate(x, y); c.rotate(deg * Math.PI / 180); c.scale(Z, Z);
    bit(n, EYE[n][0], EYE[n][1]);
    if (state === 'open') {
      if (!e.all) {
        e.lids = new Path2D(); all = e.all = new Path2D(); top = []; bot = [];
        for (i = 0; i <= 60; i++) { u = i / 30 - 1; w = e.mid + u * e.half; top.push([w, poly(e.top, u) + e.y0]); bot.unshift([w, poly(e.bot, u) + e.y0]); }
        [top, bot].forEach(function (l) { l.forEach(function (p, k) { e.lids[k ? 'lineTo' : 'moveTo'](p[0], p[1]); all.lineTo(p[0], p[1]); }); });
        all.closePath();
      }
      c.save(); c.clip(e.all);
      i = AT[who + '-iris'][2]; bit(who + '-iris', iris[0] - i, iris[1] - i);
      i = AT[who + '-iris-pupil'][2]; bit(who + '-iris-pupil', pupil[0] - i, pupil[1] - i);
      c.restore();
      c.strokeStyle = INK; c.lineWidth = 6; c.stroke(e.lids);
    }
    c.restore();
  }

  function evening(t) {
    if (t >= 28) t -= LOOP; // behind the last curtain the evening starts again
    var p = Math.max(t, 0), i = 0, s, y, m, d, q, my, sway, n, st, x, l, f;
    while (i + 1 < SKIES.length && p >= SKIES[i + 1][0] - 1e-6) i++;
    s = SKIES[i][0];
    if (s && t - s < 0.9) { // the next sky slides down in front of the last one
      paper(SKY[SKIES[i - 1][1]], 0, VIEW); y = 1080 * ease((t - s) / 0.9);
      c.globalAlpha = SHADE; c.fillStyle = '#000'; c.fillRect(L, y, A, 16); c.globalAlpha = 1;
      if (y > 0) paper(SKY[SKIES[i][1]], 0, y);
      if (y > 5) { c.fillStyle = INK; c.fillRect(L, y - 4, A, 4); }
    } else paper(SKY[SKIES[i][1]], 0, VIEW);
    m = walk(t, 1.4, 5.9, L - 170, MAN, 1104, 1.9, 11, 3.2); d = walk(t, 3.1, 6.2, R + 160, 1129, 951, 3.1, 17, 5);
    // the moon
    my = 387 * Z + 4; sway = 0;
    if (t < 8.5 || t > 12.75) { sway = 0.9 * wave(t, 8); my += 2.2 * wave(t, 4); }
    if (t < 12.75) {
      lay('moon', 338, 337, CX, my, sway);
      f = Math.max(-1, Math.min(1, ((m ? m[0] : -400) - CX) / 760));
      l = t >= 1.9 && t < 4.6 ? [f, 0.8] : look(t, [[0, 0, 0], [1.9, -1, 0.7], [4.6, f, 0.8], [5, 0.9, 0.8], [5.7, 0.25, 0.9], [6.5, -0.05, 1]]);
      q = [l[0] * 112, -30 + l[1] * 22 * (1 - 0.5 * Math.abs(l[0]))];
      eye('moon', at(p, MOON), q, [q[0] + l[0] * 14, q[1] + l[1] * 14], CX, my, sway);
    } else { s = pop(t, 12.75, 0.97); lay('moon-tucked-in', 334, 335, CX, my, sway, s, s); }
    // castle and hill
    lay('castle', 62, 158, 470, hillA(470) + 3, 0, 1.25, 1.25);
    sheet(P.a, GREEN, -5, 5);
    // the dragon
    if (d) {
      s = t >= 13.6; n = s ? 'dragon-2-curled' : 'dragon-1-standing'; x = d[0] + (s ? 22 : 0);
      oval(x + (s ? 0 : 4), FEET - 9, s ? 86 : 72, 7);
      lay(n, AT[n][2], 2 * AT[n][3] - 8, x, FEET - 7 - d[1], d[2], 1, (t > 6.3 ? 1 + 0.012 * wave(t, 3) : 1) * (s ? pop(t, 13.6, 0.7) : 1));
    }
    // the man
    if (m) {
      n = t < 8.5 ? 'man-1-blanket' : t < 12.75 ? 'man-2-lifting' : 'man-3-mug';
      st = pop(t, 8.5, 0.8) * pop(t, 12.75, 0.86) * ((t >= 8.4 && t < 8.5) || (t >= 12.65 && t < 12.75) ? 0.93 : 1);
      oval(m[0], FEET - 2, 118, 9);
      lay(n, { 'man-1-blanket': 224, 'man-2-lifting': 318, 'man-3-mug': 209 }[n], 2 * AT[n][3] - 10, m[0], FEET - m[1], m[2] + (t > 9.2 && !(t > 12.6 && t < 13.2) ? 0.5 * wave(t, 3) : 0), 1, st);
    }
  }
  function night(t) {
    var l = look(t, [[0, 0, -1], [25.3, -1, -0.1], [26.3, 1, -0.1], [27.4, 0, 0]]), q = [l[0] * 150, -70 + l[1] * 46], b = wave(t, 2.67);
    paper(SKY.blue, 0, VIEW);
    lay('castle', 62, 158, 500, hillB(500) + 5, -6 * flat, 1.25, 1.25);
    sheet(P.b, GREEN, -5, 5);
    eye('hill', at(t, HILL), q, [q[0] + l[0] * 24, q[1] + l[1] * 58], CX, 829, 0);
    lay('sleepers', 296, 1008, CX, 612, 0.35 * wave(t, 4));
    lay('dragon-3-asleep', 110, 134, CX + (3161 - 3104) * Z, 612 + (972 - 1090) * Z - 1.5 - 1.5 * b, 0.8 * b);
  }

  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1))), u, y;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    u = cv.height / VIEW; if (Math.abs(A - cv.width / u) > 0.5) measure(cv.width / u);
    c.setTransform(u, 0, 0, u, cv.width / 2 - CX * u, 0); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 1;
    if (t >= 19.3 && t < 30.2) night(t); else evening(t);
    CURTAIN.forEach(function (q) { // the blanket: up from below, a breath, down again
      if (t < q[0] || t >= q[3]) return;
      y = t < q[1] ? 1100 - 1195 * ease((t - q[0]) / (q[1] - q[0])) : t < q[2] ? -95 : -95 + 1195 * ease((t - q[2]) / (q[3] - q[2]));
      c.save(); c.translate(0, y); sheet(P.curtain, TEAL, -OFF, 6); c.lineWidth = 5; c.stroke(P.folds); c.restore();
    });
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
  function still() { draw(held ? time : 8.9); } // at rest: the blanket held up to the moon
  function prepare() {
    var x, d, i, g;
    sh = document.createElement('canvas'); sh.width = im.naturalWidth; sh.height = im.naturalHeight; x = sh.getContext('2d'); // every piece's shadow: its own shape
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, sh.width, sh.height);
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
  (window.lcShows = window.lcShows || {}).bedtime = {
    box: box,
    ready: function (done) {
      if (sh) return done();
      im = new Image(); im.onload = function () { if (!sh) prepare(); done(); }; im.src = '/images/bedtime/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcBedtime = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

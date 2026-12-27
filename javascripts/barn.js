/* The fifth header picture (2026-12-27): "The Striped Barn", the eighth paper theater set, played live on one canvas in
   .mast-show. A farmer with his eyes closed paints blackout stripes on his cow, does not notice where she ends, and goes on
   to the barn, which is awake. Night comes down like a sheet of paper and only the white is left; airplanes cross; the three
   small stripes hop away and the four big ones hop after them. At daybreak he paints a barn that is not there. Cow and barn
   come back, rain washes them clean, and it starts over.
   Times, places, gaze, colours and shadows are those of the film script, farm_film-v1.py: 40 s, 12 positions a second, and
   the end meets the beginning. New here: the frame is wider than 16:9, so the hills run on to both edges (the sheet and its
   mirror image in turn); whoever comes or goes does so past those edges, with more hops, the airplanes a little faster, and
   there are more clouds; and the plain field at the foot, where the film has its credits, is cropped. Picture:
   /images/barn/pieces.webp, packed at the film's own size by site-images/barn/make.py, which also prints AT and SET.
   show.js deals this or another film. lcBarn.at(s) shows second s and stops there; lcBarn.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, sh, dk, grain, drops, lens, lc, coat, cc;
  var LOOP = 40, N = 480, VIEW = 980, H = 1080; // seconds, positions; how much of the film's height shows
  var BARN = [1370, 800], COW = [560, 900], FOOT = 935; // middle and foot; the man's foot
  var INK = '#0c0a0e', THIN = 3, SHADE = 0.34, SKY = { evening: '#ff8c1e', night: '#5c348a', dawn: '#f05896' };
  var GLOOM = 'rgba(27, 10, 49, 0.9)'; // laid over a piece, it puts it in the dark: a tenth of its colour is left
  // the pieces: x, y, w, h in the picture
  var AT = {
    barn: [0, 0, 862, 640], carry: [868, 0, 224, 430], paint: [1098, 0, 364, 430], lit: [1468, 0, 364, 430], wide1: [1838, 0, 105, 420], wide2: [0, 646, 105, 420], slim2: [111, 646, 60, 420],
    slim1: [177, 646, 60, 420], cow: [243, 646, 500, 337], cowmask: [749, 646, 500, 337], scarecrow: [1255, 646, 261, 290], open: [1522, 646, 405, 248], openmask: [0, 1072, 405, 248],
    closed: [411, 1072, 405, 228], half: [822, 1072, 405, 195], halfmask: [1233, 1072, 405, 195], poles: [1644, 1072, 220, 170], cloud: [0, 1326, 500, 151], churns: [506, 1326, 163, 150],
    iris: [675, 1326, 147, 150], field: [0, 1483, 1920, 133], plane: [0, 1622, 230, 116], hen: [236, 1622, 129, 96]
  };
  // what the script measured on them: the field's yellow (and what the dark makes of it), the top of the hills, how far the brush reaches, from where to where
  // the paint runs on barn and cow, the eye
  var SET = { field: '#fef504', dark: '#32222d', fieldY: 513, tip: 167, barn: [339, 611], cow: [[59, 222], [59, 222], [57, 222]], eyeY: 215.5, ew: 405, eh: 163, eye: { open: [68, 231], half: [17, 178], closed: [16, 164] } };

  /* ---- the play: what, when ---- */
  var SKIES = [[17, 18.6, 'night'], [30, 31.4, 'dawn'], [37.6, 39.2, 'evening']];
  var STAND = { poles: [905, 700], scarecrow: [130, 800], hen: [1235, 800], churns: [1805, 905] }; // middle, foot
  var COW_ST = [[-60, 4.3, 5.3, 'slim2'], [40, 5.9, 6.9, 'slim1'], [140, 7.5, 8.5, 'slim2']]; // strokes: place beside the middle, from, to, which
  var BARN_ST = [[-323.2, 10, 11.2, 'wide1'], [-195.3, 11.8, 13, 'wide2'], [195.3, 14.1, 15.3, 'wide1'], [323.2, 15.7, 16.8, 'wide2']];
  var AIR = [[0, 31.7, 32.6], [0, 33, 33.9], [0, 34.3, 35]]; // strokes at a barn that is not there
  var WASH = [35.9, 37.5], RAIN = [35.3, 38];
  var LID = [[0, 'half'], [1.3, 'open'], [5.6, 'closed'], [5.75, 'open'], [10.2, 'closed'], [10.5, 'half'], [11.3, 'open'], [12, 'closed'], [12.3, 'half'], [13.1, 'open'], [14.3, 'closed'], [14.6, 'half'],
    [15.4, 'open'], [15.9, 'closed'], [16.2, 'half'], [17, 'open'], [20.4, 'half'], [20.5, 'closed'], [22.2, 'half'], [22.6, 'open'], [24.5, 'closed'], [24.65, 'open'], [27.5, 'closed'], [27.65, 'open'],
    [35.6, 'half'], [36, 'closed'], [37.2, 'half'], [37.6, 'open'], [39.4, 'half']];
  var LOOK = [[0, 'man'], [4.2, 'cow'], [8.8, 'man'], [16.9, 'us'], [18.6, 'planes'], [22.2, 'cow'], [24.4, 'man'], [25.2, 'left'], [26.9, 'us'], [28.4, 'left'], [32.6, 'right'], [34.6, 'man'], [35.5, 'up'], [37.4, 'man']];
  var AIMS = { us: [0, 0.05], left: [-1, 0.3], right: [1, 0.3], up: [0.05, -0.8] };
  var sin = Math.sin, PI = Math.PI, GAZE, WAYS;
  function ease(u) { u = Math.min(Math.max(u, 0), 1); return u * u * (3 - 2 * u); }
  function step(keys, t) { var v = keys[0][1], i; for (i = 0; i < keys.length && t >= keys[i][0]; i++) v = keys[i][1]; return v; }
  function ways(man, cow, barn) { // from, to, x, x, hops, height; the three numbers are the places out of sight
    var C = COW_ST.map(function (s) { return COW[0] + s[0] + SET.tip; }), B = BARN_ST.map(function (s) { return BARN[0] + s[0] - SET.tip; });
    var far = function (n, a, b, film) { return Math.round(n * Math.abs(a - b) / Math.abs(film - b)); }; // a longer way in the same time: more hops, not longer ones
    return {
      man: [[0.4, 3.7, man, C[0], far(11, man, C[0], 2160), 34], [5.4, 5.8, C[0], C[1], 1, 26], [7, 7.4, C[1], C[2], 1, 26], [8.8, 9.7, C[2], B[0], 2, 26], [11.3, 11.7, B[0], B[1], 1, 26],
        [13.1, 14, B[1], B[2], 3, 26], [15.35, 15.65, B[2], B[3], 1, 26], [38, 39.8, B[3], man, far(6, man, B[3], 2160), 34]],
      cow: [[22.8, 25, COW[0], cow, far(5, cow, COW[0], -340), 40], [32.3, 34, cow, COW[0], far(5, cow, COW[0], -340), 40]],
      barn: [[25, 29.5, BARN[0], barn, far(8, barn, BARN[0], -480), 62], [32.9, 36, barn, BARN[0], far(7, barn, BARN[0], -480), 62]]
    };
  }
  function travel(way, t) { // x, height above the ground, lean in degrees
    var x = way[0][2], i, m, u, k;
    for (i = 0; i < way.length; i++) {
      m = way[i];
      if (t >= m[1]) x = m[3];
      else if (t >= m[0]) { u = (t - m[0]) / (m[1] - m[0]); k = sin(PI * ((u * m[4]) % 1)); return [m[2] + (m[3] - m[2]) * u, m[5] * k, (Math.floor(u * m[4]) % 2 ? -1 : 1) * k * Math.min(3, m[5] / 14)]; }
    }
    return [x, 0, 0];
  }
  function planes(t, from) { return 1189 + (t - 20.9) * Math.max(690, (1319 - (from || 0)) / 2.3); } // from: the frame's left edge; they come in past it when the night is down, and are over the barn at the same time in every frame
  function gaze() { // the iris at every position, -1 to 1; it moves in small steps, like a cut-out
    var way = ways(2160, -340, -480), x = 0, y = 0, out = [], i, t, k, a, b, p, go = function (d) { return Math.min(Math.max(d, -0.34), 0.34); };
    for (i = 0; i < 2 * N; i++) {
      t = (i % N) / 12; k = step(LOOK, t); p = AIMS[k];
      if (!p) { p = k === 'planes' ? [planes(t), -0.75] : [travel(way[k], t)[0], k === 'man' ? 0.75 : 0.6]; p[0] = (p[0] - travel(way.barn, t)[0]) / 420; }
      a = Math.min(Math.max(p[0], -1), 1); b = p[1] * (1 - 0.45 * Math.abs(a));
      x += go(a - x); y += go(b - y); out[i % N] = [x, y];
    }
    return out;
  }

  /* ---- drawing, in the film's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the film's
  function pic(g, img, n, x, y) { var q = AT[n]; g.drawImage(img, q[0], q[1], q[2], q[3], x, y, q[2], q[3]); }
  function stand(n, x, foot, off, img, deg, flip, more) { // a piece on its own hard shadow, turned about the middle of its foot; more() draws on it, from its upper left corner
    var q = AT[n], s;
    if (x + q[2] / 2 + 60 < L || x - q[2] / 2 - 60 > R) return;
    for (s = 0; s < 2; s++) {
      c.save(); c.globalAlpha = s ? 1 : SHADE; c.translate(x + (s ? 0 : off), foot + (s ? 0 : off));
      if (flip) c.scale(-1, 1);
      if (deg) c.rotate(-deg * PI / 180);
      c.translate(-q[2] / 2, -q[3]); pic(c, s ? img : sh, n, 0, 0);
      if (s && more) more();
      c.restore();
    }
  }
  function strip(img, n, off, y) { // the sheet and its mirror image in turn; the joins lie on whole pixels
    var q = AT[n], w = q[2], k = Math.floor((L - off) / w), a, b, X = function (v) { return Math.round((v - L) * U); };
    for (; k * w + off < R; k++) {
      a = X(k * w) + Math.round(off * U); b = X((k + 1) * w) + Math.round(off * U);
      c.save(); c.setTransform(k % 2 ? -1 : 1, 0, 0, 1, k % 2 ? b : a, Math.round(y * U));
      c.drawImage(img, q[0] + 1, q[1], w - 2, q[3], 0, 0, b - a, q[3] * U); c.restore(); // not the outermost column: it blends with nothing
    }
  }
  function stroke(g, s, x, y0, y1, t, wash) { // one stroke of paint: a long strip that slides down behind an edge; the rain takes it from the top
    var q = AT[s[3]], d = y1 - y0, end = y0 + d * ease((t - s[1]) / (s[2] - s[1])), top = y0 + Math.round(wash * d);
    if (t < s[1]) return;
    g.save(); g.beginPath(); g.rect(x - q[2] / 2, top, q[2], y1 + 6 - top); g.clip();
    pic(g, im, s[3], x - q[2] / 2, end - q[3] + wash * d * 1.35);
    if (end - y0 > 60) { g.fillStyle = INK; g.fillRect(x - q[2] / 2 + 1, top, q[2] - 2, 3); }
    g.restore();
  }
  function paints(k, t) { // on the barn or the cow, as much paint as there is at t
    var wash = ease((t - WASH[0]) / (WASH[1] - WASH[0])), w = AT[k][2] / 2;
    if (wash >= 1) return;
    if (k === 'barn') { BARN_ST.forEach(function (s) { stroke(c, s, w + s[0], SET.barn[0], SET.barn[1], t, wash); }); return; }
    if (t < COW_ST[0][1]) return;
    cc.globalCompositeOperation = 'source-over'; cc.clearRect(0, 0, coat.width, coat.height); // hers stays inside her outline
    COW_ST.forEach(function (s, j) { stroke(cc, s, w + s[0], SET.cow[j][0], SET.cow[j][1], t, wash); });
    cc.globalCompositeOperation = 'destination-in'; pic(cc, im, 'cowmask', 0, 0);
    c.drawImage(coat, 0, 0);
  }
  function eye(i, t, img) {
    var lid = step(LID, t), e = AT[lid], y0 = SET.eye[lid][0], y1 = SET.eye[lid][1], g = GAZE[i], q = AT.iris, r = q[3] / 2, x = AT.barn[2] / 2 - e[2] / 2, cy = lid === 'half' ? y1 - SET.eh / 2 : (y0 + y1) / 2, y = SET.eyeY - cy;
    pic(c, img, lid, x, y);
    if (lid === 'closed') return;
    lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, lens.width, lens.height); pic(lc, im, lid + 'mask', 0, 0); // the white, which keeps its colour in the dark, and on it the iris
    lc.globalCompositeOperation = 'source-in'; pic(lc, im, lid, 0, 0);
    lc.globalCompositeOperation = 'source-atop'; pic(lc, im, 'iris', e[2] / 2 + g[0] * (SET.ew / 2 - r * 1.25) - q[2] / 2, cy + g[1] * SET.eh * 0.26 - r);
    c.drawImage(lens, x, y);
  }
  function brush(t) { // how far down the brush is, 0 to 1, or -1
    var u = -1;
    COW_ST.concat(BARN_ST, AIR).some(function (s) { if (t >= s[1] - 0.2 && t < s[2] + 0.15) { u = ease((t - s[1]) / (s[2] - s[1])); return true; } });
    return u;
  }
  function scene(i, sky) {
    var t = i / 12, dim = sky === 'night', P = dim ? dk : im, m, x, y, u, a, b, s, d;
    c.fillStyle = SKY[sky]; c.fillRect(L - 2, 0, A + 4, VIEW); c.fillStyle = grain; c.fillRect(L - 2, 0, A + 4, VIEW);
    if (dim) [[0, 70], [-270, 20], [-290, 160]].forEach(function (p) { stand('plane', planes(t, L) + p[0], p[1] + AT.plane[3] + 4 * sin(t * 3 + p[0]), 8, im); }); // black already
    c.globalAlpha = SHADE; strip(sh, 'field', 8, SET.fieldY + 8); c.globalAlpha = 1; strip(P, 'field', 0, SET.fieldY);
    y = SET.fieldY + AT.field[3] - 2; c.fillStyle = dim ? SET.dark : SET.field; c.fillRect(L - 2, y, A + 4, VIEW - y);
    ['poles', 'scarecrow', 'hen'].forEach(function (k) { stand(k, STAND[k][0], STAND[k][1] + (k === 'hen' ? 2 * sin(t * 2.4) : 0), 7, P); });
    m = travel(WAYS.barn, t); s = t >= 24.4 && t < 25; // it flinches when the brush touches it, and before it goes
    BARN_ST.forEach(function (p) { if (t >= p[1] && t < p[1] + 0.45) s = true; });
    stand('barn', m[0] + (s ? (i % 2 ? -4 : 4) : 0), BARN[1] - m[1], 12, P, m[2], false, function () { paints('barn', t); eye(i, t, P); });
    stand('churns', STAND.churns[0], STAND.churns[1], 7, P);
    m = travel(WAYS.cow, t); stand('cow', m[0], COW[1] - m[1], 11, P, m[2], t > 32 && t < 34.3, function () { paints('cow', t); });
    m = travel(WAYS.man, t); u = brush(t); a = t >= 3.9 && t < 37.6 ? 'paint' : 'carry';
    b = m[2] + (a === 'paint' && u >= 0 ? 3 - 6 * u : 0);
    stand(a, m[0], FOOT - m[1] - (u >= 0 ? 10 * (1 - u) : 0), 11, P, u >= 0 ? -b : b, t < 9.2, dim && a === 'paint' && function () { pic(c, im, 'lit', 0, 0); }); // the paint in his hands glows too
    if (t >= RAIN[0] && t < RAIN[1] + 0.8) {
      a = 80 + (VIEW - 80) * Math.min(1, (t - RAIN[0]) / 0.5); b = 80 + (VIEW - 80) * Math.max(0, (t - RAIN[1]) / 0.5);
      if (b < a) { c.save(); c.beginPath(); c.rect(L, b, A, a - b); c.clip(); c.translate(0, (i * 66) % 540); c.fillStyle = drops; c.fillRect(L, -540, A, VIEW + 540); c.restore(); }
    }
    if (t > 33.4 && t < 39.4) {
      s = ease((t - 33.6) / 1.4) - 1 + ease((t - 38) / 1.2); d = Math.max(2100, A + 800);
      for (b = Math.floor((L - 500) / 473.3); (x = 250 + 473.3 * b) < R + 260; b++) stand('cloud', x + s * d, 122 + (b % 2 ? 16 : 0) + 4 * sin(t * 2 + b), 9, im);
    }
  }
  function show(i) {
    var t = i / 12, now = 'evening', next, y;
    SKIES.forEach(function (s) { if (t >= s[1]) now = s[2]; else if (t >= s[0]) { next = s[2]; y = H * ease((t - s[0]) / (s[1] - s[0])); } });
    if (!next || y < VIEW) scene(i, now);
    if (!next || y <= 0) return;
    c.globalAlpha = SHADE; c.fillStyle = '#000'; c.fillRect(L, y, A, 16); c.globalAlpha = 1; // a new light slides down like a sheet of paper
    c.save(); c.beginPath(); c.rect(L, 0, A, y); c.clip(); scene(i, next); c.restore();
    c.fillStyle = INK; c.fillRect(L, y - THIN / 2, A, THIN);
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1))), mid;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    U = cv.height / VIEW; A = cv.width / U; mid = 960 + Math.min(Math.max(0, (1920 - A) * 0.56), 140); L = mid - A / 2; R = mid + A / 2; // narrower than the film: cow and barn stay in view
    WAYS = ways(Math.max(2160, R + 200), Math.min(-340, L - 300), Math.min(-480, L - 470));
    c.setTransform(U, 0, 0, U, -L * U, 0); c.imageSmoothingQuality = 'high'; c.globalAlpha = 1;
    show(Math.floor(t * 12 + 1e-6) % N);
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
  function still() { draw(held ? time : 18.5); } // at rest: only the white is left, and the eye is on us
  function sheet(w, h) { var g = document.createElement('canvas'); g.width = w; g.height = h; return g; }
  function tint(op, color) { var g = sheet(im.naturalWidth, im.naturalHeight), x = g.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = op; x.fillStyle = color; x.fillRect(0, 0, g.width, g.height); return g; }
  function prepare() {
    var x, d, i, g, o, a, b, n = 5, dice = function () { n = (n * 16807) % 2147483647; return n / 2147483647; };
    dk = tint('source-atop', GLOOM); // every piece in the dark
    lens = sheet(AT.open[2], AT.open[3]); lc = lens.getContext('2d'); coat = sheet(AT.cow[2], AT.cow[3]); cc = coat.getContext('2d');
    g = sheet(1936, 540); x = g.getContext('2d'); x.lineCap = 'round'; // the rain: short slanting strips, the same ones every time
    for (i = 0; i < 110; i++) {
      a = (i % 22) * 88 + 12 + dice() * 60; b = Math.floor(i / 22) * 108 + dice() * 70;
      [-540, 0].forEach(function (o) { [[INK, 9], ['#28aaeb', 5]].forEach(function (k) { x.strokeStyle = k[0]; x.lineWidth = k[1]; x.beginPath(); x.moveTo(a, b + o); x.lineTo(a - 9, b + 36 + o); x.stroke(); }); });
    }
    drops = c.createPattern(g, 'repeat');
    g = sheet(256, 256); x = g.getContext('2d'); d = x.createImageData(256, 256); // the paper's grain
    for (i = 0; i < d.data.length; i += 4) { o = (Math.random() + Math.random() + Math.random() - 1.5) * 8; d.data[i] = d.data[i + 1] = d.data[i + 2] = o > 0 ? 255 : 0; d.data[i + 3] = Math.abs(o); }
    x.putImageData(d, 0, 0); grain = c.createPattern(g, 'repeat'); GAZE = gaze();
    sh = tint('source-in', '#000'); // every piece's shadow: its own shape
  }
  function wire() {
    wired = true;
    if (window.ResizeObserver) new ResizeObserver(function () { if (!on) return; if (calm.matches || held) still(); else draw(Math.max(0, shown) / 12); }).observe(box);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); else halt(); }).observe(box);
    if (calm.addEventListener) calm.addEventListener('change', function () { if (!on) return; if (calm.matches) { halt(); still(); } else go(); });
  }
  (window.lcShows = window.lcShows || {}).barn = {
    box: box,
    ready: function (done) {
      if (sh) return done();
      im = new Image(); im.onload = function () { if (!sh) prepare(); done(); }; im.src = '/images/barn/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcBarn = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

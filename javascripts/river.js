/* The fourth header picture (2026-12-26): "Down the River", the seventh paper theater set, played live on one canvas in
   .mast-show. A man fishes with his eyes closed and drifts past the last war, a duck asleep beside him; a periscope comes up,
   looks at airplanes, searchlight, haystack, signpost, cottage and bridge, and at us; then the submarine lifts them all out
   of the water and puts them back. He notices nothing.
   Times, places, gaze, loops and shadows are those of the film script, river_film-v1.py: 40 s, 12 positions a second, and the
   end meets the beginning. New here: the frame is wider than 16:9, so more of the river is in view on both sides, and the
   plain water at the foot, where the film has its credits, is cropped, with the reeds moved up to match; and the duck sits
   70 px further back (800 in the film), since the painted boat is longer than the stand-in and hid its face. Picture:
   /images/river/pieces.webp, packed at the film's own size by site-images/river/make.py, which also prints AT and SET.
   show.js deals this or another film. lcRiver.at(s) shows second s and stops there; lcRiver.play() goes on. */
(function () {
  var box = document.querySelector('.mast-show');
  if (!box) return;
  if (!box.hasAttribute('data-theater')) { box = document.createElement('div'); box.className = 'show-film'; } // show.js puts it in the header or in the strip above the footer
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), im, sh, grain, under, uc, lens, lc;
  var LOOP = 40, N = 480, VIEW = 980, CX = 960; // seconds, positions; how much of the film's height (1080) shows; its middle
  var WATER = 810, SHORE = 650, FAR = 704, FOOT = 1075; // waterline at the boat; foot of the bank; far waves; foot of the reeds
  var EX = 545, BX = 1130, DX = 730, DECK = 22, RISE = 190; // periscope, boat, duck; deck below the waterline; how far all of it rises
  var INK = '#0c0a0e', THIN = 4.6, SHADE = 0.34, BEAMS = '#fcf09e', SKY = { night: '#105260', dawn: '#f05896', day: '#fad628' };
  // the pieces: x, y, w, h in the picture
  var AT = {
    tube: [0, 0, 392, 560], man: [398, 0, 710, 480], reeds: [1114, 0, 312, 330], bridge: [0, 566, 543, 300], hull: [0, 872, 1430, 285], signpost: [1436, 872, 216, 250], bank: [0, 1163, 1920, 250],
    cottage: [0, 1419, 317, 215], searchlight: [323, 1419, 158, 210], haystack: [487, 1419, 250, 190], open: [743, 1419, 296, 181], openmask: [1045, 1419, 296, 181], closed: [1347, 1419, 296, 167],
    balloon: [0, 1640, 297, 150], half: [303, 1640, 296, 143], halfmask: [605, 1640, 296, 143], duck: [907, 1640, 178, 112], blocks: [1091, 1640, 293, 110], iris: [1390, 1640, 107, 109],
    plane: [1503, 1640, 230, 94], near: [0, 1796, 1920, 55], far: [0, 1857, 1600, 33]
  };
  // what the script measured on them: the water's blue, the top of the hills, the searchlight's glass, the rod's tip and the
  // boat's middle (from the middle of the piece's foot), the hull's deck, the periscope's head, the eye
  var SET = { water: '#0124e7', bankY: 405, lamp: [-29.5, 486.7], tip: [354, -440], boat: -47, deck: 98, head: [2, 161], headX: 0, ew: 296, eh: 118, eye: { open: [50, 168], half: [12, 130], closed: [12, 119] } };

  /* ---- the play: what, when ---- */
  var SKIES = [[19, 20.6, 'dawn'], [26.4, 28, 'day'], [37.2, 38.8, 'night']];
  var PASS = { searchlight: 15.8, haystack: 18.6, blocks: 21.3, signpost: 24, cottage: 29.4, bridge: 35.2, balloon: 38.8 }; // the second at which it passes the eye
  var THINGS = ['searchlight', 'haystack', 'blocks', 'signpost', 'cottage', 'bridge'];
  var REEDS = [2, 9.3, 17.2, 23.1, 28, 38];
  var UP = [[0, 0], [2.6, 0], [3.1, 0.56], [3.9, 0.56], [4.4, 1], [10.3, 1], [10.6, 0], [12.8, 0], [13.2, 0.56], [14.2, 0.56], [14.7, 1], [38, 1], [38.8, 0], [40, 0]]; // share of the periscope above the water
  var LIFT = [[0, 0], [29.8, 0], [30.7, 1.06], [31, 0.97], [31.25, 1], [36, 1], [36.9, -0.05], [37.2, 0], [40, 0]];
  var LID = [[0, 'closed'], [3, 'half'], [4.3, 'open'], [7, 'half'], [7.09, 'closed'], [7.25, 'open'], [10.25, 'closed'], [13, 'half'], [14.5, 'open'], [17.4, 'half'], [18.9, 'open'], [20.8, 'closed'],
    [20.95, 'open'], [25.6, 'half'], [25.68, 'closed'], [25.84, 'open'], [29.7, 'closed'], [30.9, 'open'], [32.7, 'closed'], [32.95, 'open'], [37.3, 'half'], [37.9, 'closed']];
  var LOOK = [[0, 'man'], [5.3, 'planes'], [8.4, 'lamp'], [13, 'left'], [13.6, 'lamp'], [16.2, 'haystack'], [19, 'up'], [20.9, 'man'], [21.8, 'signpost'], [25.2, 'us'], [26.5, 'up'], [27.6, 'cottage'],
    [29.2, 'man'], [31.9, 'us'], [33.4, 'man'], [34.4, 'bridge'], [36.6, 'man']];
  var BEAM = [[8.6, 100, -500], [9.6, 420, -60], [10.25, EX, 330], [10.5, EX - 10, WATER], [11.9, EX - 10, WATER], [12.6, 60, -300]]; // what the light points at
  var sin = Math.sin, PI = Math.PI, GAZE;
  function turns(t, n) { return sin(2 * PI * t * n / LOOP + (arguments[2] || 0)); } // n times a loop
  function track(keys, t) {
    for (var i = 0, a, b, u; i + 1 < keys.length; i++) {
      a = keys[i]; b = keys[i + 1];
      if (a[0] <= t && t < b[0]) { u = (t - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); return a.slice(1).map(function (p, j) { return p + (b[j + 1] - p) * u; }); }
    }
    return keys[keys.length - 1].slice(1);
  }
  function step(keys, t) { var v = keys[0][1], i; for (i = 0; i < keys.length && t >= keys[i][0]; i++) v = keys[i][1]; return v; }
  function wrap(x, n) { return ((x + n / 2) % n + n) % n - n / 2; }
  function where(k, t) { return wrap(EX + 192 * (PASS[k] - t), 7680); }
  function planes(t) { return -700 + (t - 4.9) * 640; }
  function gaze() { // the iris at every position, -1 to 1; it moves in small steps, like a cut-out
    var x = 0, y = 0, out = [], i, t, k, a, b, go = function (d) { return Math.min(Math.max(d, -0.34), 0.34); };
    for (i = 0; i < 2 * N; i++) {
      t = (i % N) / 12; k = step(LOOK, t);
      if (k === 'us') { a = 0; b = 0.05; } else if (k === 'left') { a = -1; b = 0.1; } else if (k === 'up') { a = 0.1; b = -0.8; } else if (k === 'man') { a = 0.85; b = 0.55; }
      else if (k === 'planes') { a = (planes(t) - EX) / 420; b = -0.75; } else if (k === 'lamp') { a = (where('searchlight', t) - EX) / 420; b = 0.35; } else { a = (where(k, t) - EX) / 420; b = 0.45; }
      a = Math.min(Math.max(a, -1), 1); b *= 1 - 0.45 * Math.abs(a);
      x += go(a - x); y += go(b - y); out[i % N] = [x, y];
    }
    return out;
  }

  /* ---- drawing, in the film's pixels ---- */
  var A = 0, L, R, U = 1; // the frame's width, its edges, the canvas's pixels for one of the film's
  function paper(color, y, h) { c.fillStyle = color; c.fillRect(L - 2, y, A + 4, h); c.fillStyle = grain; c.fillRect(L - 2, y, A + 4, h); }
  function pic(g, img, n, x, y, deg) { // deg: about the middle of its foot
    var q = AT[n];
    g.save(); g.translate(x, y);
    if (deg) { g.translate(q[2] / 2, q[3]); g.rotate(-deg * PI / 180); g.translate(-q[2] / 2, -q[3]); }
    g.drawImage(img, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); g.restore();
  }
  function lay(n, x, y, off, deg) { // a piece on its own hard shadow
    if (off) { c.globalAlpha = SHADE; pic(c, sh, n, x + off, y + off, deg); c.globalAlpha = 1; }
    pic(c, im, n, x, y, deg);
  }
  function strip(g, img, n, off, y) { // a tile and its mirror image in turn; the joins lie on whole pixels
    var q = AT[n], w = q[2], k = Math.floor((L + off) / w), a, b, X = function (v) { return Math.round((v - off - L) * U); };
    for (; k * w - off < R; k++) {
      a = X(k * w); b = X((k + 1) * w);
      g.save(); g.setTransform(k % 2 ? -1 : 1, 0, 0, 1, k % 2 ? b : a, Math.round(y * U));
      g.drawImage(img, q[0] + 1, q[1], w - 2, q[3], 0, 0, b - a, q[3] * U); g.restore(); // not the outermost column: it blends with nothing
    }
  }
  function flood(g, y, color) { g.fillStyle = color; g.fillRect(L - 2, y, A + 4, VIEW + 20 - y); }
  function rope(g, x, y) { g.fillRect(x - THIN / 2, y, THIN, 270); }

  function sky(t) {
    var now = 'night', next, y;
    SKIES.forEach(function (s) { if (t >= s[1]) now = s[2]; else if (t >= s[0]) { next = s[2]; y = 620 * track([[s[0], 0], [s[1], 1]], t)[0]; } });
    paper(SKY[now], 0, VIEW);
    if (!next) return;
    c.globalAlpha = SHADE; c.fillStyle = '#000'; c.fillRect(L, y, A, 16); c.globalAlpha = 1; // the next sheet slides down in front
    if (y > 0) paper(SKY[next], 0, y);
    c.fillStyle = INK; c.fillRect(L, y - THIN / 2, A, THIN);
  }
  function bank(i, t) { // the far shore and all that stands on it, one long sheet
    var bx = where('balloon', t), all = [], off = 16 * i;
    THINGS.concat('balloon').forEach(function (k) {
      var q = AT[k], x = where(k, t) - q[2] / 2;
      if (x < R && x + q[2] + 20 > L) all.push([k, x, k === 'balloon' ? 150 : (k === 'bridge' ? SHORE + 70 : SHORE - 22) - q[3]]);
    });
    // its one shadow on the sky
    if (under.width !== cv.width || under.height !== cv.height) { under.width = cv.width; under.height = cv.height; }
    uc.setTransform(1, 0, 0, 1, 0, 0); uc.clearRect(0, 0, under.width, under.height); uc.setTransform(c.getTransform()); uc.fillStyle = '#000';
    rope(uc, bx, 290); strip(uc, sh, 'bank', off, SET.bankY); all.forEach(function (p) { pic(uc, sh, p[0], p[1], p[2]); });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = SHADE; c.drawImage(under, 9 * U, 9 * U); c.restore();
    c.fillStyle = INK; rope(c, bx, 290);
    all.forEach(function (p) { if (p[0] === 'balloon') lay(p[0], p[1], p[2], 7); });
    flood(c, SET.bankY + AT.bank[3] - 2, SET.water); strip(c, im, 'bank', off, SET.bankY);
    all.forEach(function (p) { if (p[0] !== 'balloon') lay(p[0], p[1], p[2], 7); });
  }
  function beam(t) { // one flat sheet of pale-yellow paper
    if (t < BEAM[0][0] || t >= BEAM[BEAM.length - 1][0]) return;
    var x = where('searchlight', t) + SET.lamp[0], y = SET.lamp[1], p = track(BEAM, t), d = Math.hypot(p[0] - x, p[1] - y), u = (p[0] - x) / d, v = (p[1] - y) / d, far = p[1] > WATER - 60 ? d : 2400, w = 26 + far * 0.085;
    c.beginPath(); c.moveTo(x - v * 24, y + u * 24); c.lineTo(x + v * 24, y - u * 24); c.lineTo(x + u * far + v * w, y + v * far - u * w); c.lineTo(x + u * far - v * w, y + v * far + u * w); c.closePath();
    c.fillStyle = BEAMS; c.fill(); c.fillStyle = grain; c.fill(); c.strokeStyle = INK; c.lineWidth = THIN; c.stroke();
  }
  function periscope(i, t, ty, end) {
    var q = AT.tube, x = EX - q[2] / 2 - SET.headX, lid = step(LID, t), e = AT[lid], y0 = SET.eye[lid][0], y1 = SET.eye[lid][1], g = GAZE[i], r = AT.iris[3] / 2, cy, m, h = Math.max(1, end - ty), s;
    c.save(); c.beginPath(); c.rect(x - 20, ty - 20, q[2] + 60, h + 20); c.clip();
    for (s = 0; s < 2; s++) { // the shadow, then the tube; it goes on below the piece's cut end
      c.globalAlpha = s ? 1 : SHADE;
      c.drawImage(s ? im : sh, q[0], q[1] + q[3] - 42, q[2], 4, x + (s ? 0 : 10), ty + q[3] - 41 + (s ? 0 : 10), q[2], 460);
      c.drawImage(s ? im : sh, q[0], q[1], q[2], q[3] - 40, x + (s ? 0 : 10), ty + (s ? 0 : 10), q[2], q[3] - 40);
    }
    c.restore();
    cy = lid === 'open' ? (y0 + y1) / 2 : y1 - SET.eh / 2; m = lid === 'closed' ? (y0 + y1) / 2 : cy;
    s = [x + q[2] / 2 + SET.headX - e[2] / 2, ty + (SET.head[0] + SET.head[1]) / 2 + 4 - m];
    c.save(); c.beginPath(); c.rect(x, ty, q[2], h); c.clip(); pic(c, im, lid, s[0], s[1]);
    if (lid !== 'closed') { // the iris shows only where the eye is white
      lc.globalCompositeOperation = 'copy'; m = AT.iris;
      lc.drawImage(im, m[0], m[1], m[2], m[3], e[2] / 2 + g[0] * (SET.ew / 2 - r * 1.25) - m[2] / 2, cy + g[1] * SET.eh * 0.26 - r, m[2], m[3]);
      lc.globalCompositeOperation = 'destination-in'; m = AT[lid + 'mask']; lc.drawImage(im, m[0], m[1], m[2], m[3], 0, 0, m[2], m[3]);
      c.drawImage(lens, s[0], s[1]);
    }
    c.restore();
  }
  function show(i) {
    var t = i / 12, bob = 5 * turns(t, 10), tilt = 0.5 * turns(t, 10, 1.1), px = planes(t), lift = track(LIFT, t)[0] * RISE, up = track(UP, t)[0], base, hx, x, y, n;
    sky(t);
    if (t > 3.4 && t < 12) [[0, 130], [-270, 60], [-290, 205]].forEach(function (p) { lay('plane', px + p[0] - 115, p[1] + 4 * sin(t * 3 + p[0]), 8); });
    bank(i, t); beam(t);
    y = FAR + 3 * turns(t, 8); flood(c, y + AT.far[3] - 2, SET.water); strip(c, im, 'far', 20 * i, y);
    base = WATER + DECK + bob - lift + (t >= 29.2 && t < 29.8 ? (i % 2 ? -3 : 3) : 0); // the level of the deck
    if (up > 0 || lift > 0) periscope(i, t, base - DECK - 500 + (1 - up) * 520, base + 60);
    hx = 985 - AT.hull[2] / 2;
    if (lift > 2) lay('hull', hx, base - SET.deck, 12);
    x = BX - SET.boat + SET.tip[0]; y = base + 5 + SET.tip[1] - 6 * tilt; // the line, from the tip of the rod
    c.strokeStyle = INK; c.lineWidth = THIN; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2 * tilt, x < hx + AT.hull[2] * 0.95 ? base + 4 : Math.max(base, WATER) + 40); c.stroke();
    lay('duck', DX - AT.duck[2] / 2, base + 4 - AT.duck[3], 9, -tilt);
    lay('man', BX - SET.boat - AT.man[2] / 2, base + 5 - AT.man[3], 11, tilt);
    y = WATER - 14 + 4 * turns(t, 8, 2); flood(c, y + AT.near[3] - 2, SET.water); strip(c, im, 'near', 24 * i, y);
    REEDS.forEach(function (s, j) { // right in front, the fastest: as cut, mirrored, smaller
      x = wrap(960 + (s - t) * 336, 13440); n = AT.reeds;
      if (x < L - 300 || x > R + 300) return;
      y = j % 3 === 2 ? 270 / n[3] : 1;
      for (var s1 = 0; s1 < 2; s1++) {
        c.save(); c.globalAlpha = s1 ? 1 : SHADE; c.translate(x + (s1 ? 0 : 12), FOOT + (s1 ? 0 : 12)); c.scale(j % 3 === 1 ? -y : y, y);
        pic(c, s1 ? im : sh, 'reeds', -n[2] / 2, -n[3], (j % 3 === 1 ? -1.2 : 1.2) * turns(t, 11, j)); c.restore();
      }
    });
  }
  function draw(t) {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2400 / w, Math.sqrt(2.6e6 / (w * h || 1)));
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    U = cv.height / VIEW; A = cv.width / U; L = CX - A / 2; R = CX + A / 2;
    c.setTransform(U, 0, 0, U, -L * U, 0); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 1;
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
  function still() { draw(held ? time : 32.4); } // at rest: all of them on the submarine's back, the eye on us
  function prepare() {
    var x, d, i, g;
    sh = document.createElement('canvas'); sh.width = im.naturalWidth; sh.height = im.naturalHeight; x = sh.getContext('2d'); // every piece's shadow: its own shape
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, sh.width, sh.height);
    under = document.createElement('canvas'); uc = under.getContext('2d');
    lens = document.createElement('canvas'); lens.width = AT.open[2]; lens.height = Math.max(AT.open[3], AT.half[3]); lc = lens.getContext('2d');
    g = document.createElement('canvas'); g.width = g.height = 256; x = g.getContext('2d'); d = x.createImageData(256, 256); // the paper's grain
    for (i = 0; i < d.data.length; i += 4) { g.v = (Math.random() + Math.random() + Math.random() - 1.5) * 8; d.data[i] = d.data[i + 1] = d.data[i + 2] = g.v > 0 ? 255 : 0; d.data[i + 3] = Math.abs(g.v); }
    x.putImageData(d, 0, 0); grain = c.createPattern(g, 'repeat'); GAZE = gaze();
  }
  function wire() {
    wired = true;
    if (window.ResizeObserver) new ResizeObserver(function () { if (!on) return; if (calm.matches || held) still(); else draw(Math.max(0, shown) / 12); }).observe(box);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); else halt(); }).observe(box);
    if (calm.addEventListener) calm.addEventListener('change', function () { if (!on) return; if (calm.matches) { halt(); still(); } else go(); });
  }
  (window.lcShows = window.lcShows || {}).river = {
    box: box,
    ready: function (done) {
      if (sh) return done();
      im = new Image(); im.onload = function () { if (!sh) prepare(); done(); }; im.src = '/images/river/pieces.webp';
    },
    on: function () { on = true; held = false; time = 0; shown = -1; box.lcDark = false; box.appendChild(cv); if (calm.matches) still(); else draw(0); if (!wired) wire(); go(); },
    off: function () { on = false; halt(); cv.remove(); }
  };
  window.lcRiver = {
    at: function (s) { held = true; halt(); time = s; if (on) draw(s); },
    play: function () { held = false; go(); }
  };
})();

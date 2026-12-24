/* Cuts layer (2026-12-24, see /stylesheets/cuts.css): figures cut from the posters, dealt like the faces.
   Files: /images/cuts/<name>.webp. CUTS and GROUNDS are copied from the web-effect kit's
   kit/posters/cuts.json, which its cutouts.py writes along with the files.
   window.lcCuts: deal() again, fly(name) sends one across the header, drop() the parachutist, place() re-measures the sitters, sit(name)
   puts that figure on the headings,
   scene('beast'|'cat'|'green-cat'|'lime-cat'|'orange-cat') deals the scene with that animal, scene(name, true) with the mushroom cloud too, scene('shore') the seaside. */
(function () {
  // name: [role, width, height]. sit = stands on a rule; scene = the same, but black, so only on a coloured
  // scene; fly = crosses the sky; drop = comes down the window; hang = the big eyes; rise = comes up behind the hill;
  // set = the parts of the seaside scene
  var CUTS = { cat: ['sit', 560, 215], 'reader-table': ['sit', 360, 485], beast: ['scene', 560, 343], 'reader-rock': ['sit', 360, 391],
    squatter: ['sit', 400, 459], 'green-cat': ['sit', 200, 216], 'lime-cat': ['sit', 200, 293], listener: ['sit', 360, 548],
    plane: ['fly', 300, 168], 'orange-plane': ['fly', 300, 176], saucer: ['fly', 260, 112], parachutist: ['drop', 200, 329],
    'striped-eye': ['hang', 640, 338], 'speaker-eye': ['hang', 560, 568], 'pink-eye': ['hang', 480, 219],
    'orange-cat': ['sit', 360, 405], mushroom: ['rise', 280, 276],
    rocket: ['fly', 300, 145], shore: ['set', 1100, 1258] };
  // sky, hill, road (null = a flat floor), sampled from each poster
  var GROUNDS = [['#fa650e', '#91c35e', '#ec352c'], ['#4a207f', '#91c35e', '#ec352c'], ['#fcd911', '#e62222', '#f66615'],
    ['#67861f', '#2d6bbe', '#fcb917'], ['#942ac9', '#9792a9', null]];
  var HUE = { cat: 'blue', plane: 'blue', beast: 'black', 'orange-plane': 'orange', 'green-cat': 'green', 'lime-cat': 'green', 'orange-cat': 'orange', mushroom: 'orange', rocket: 'yellow' };
  var TALL = { cat: 58, 'green-cat': 62, 'lime-cat': 74, 'orange-cat': 76 }; // px on a rule; the people are 96
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function names() { var r = [].slice.call(arguments); return Object.keys(CUTS).filter(function (n) { return r.indexOf(CUTS[n][0]) >= 0; }); }
  function set(i, n) { i.width = CUTS[n][1]; i.height = CUTS[n][2]; i.setAttribute('data-cut', n); i.src = '/images/cuts/' + n + '.webp'; }
  function img(n, cls, lazy) {
    var i = new Image();
    if (lazy) i.loading = 'lazy';
    i.alt = ''; i.className = 'cut ' + cls; i.setAttribute('aria-hidden', 'true');
    set(i, n);
    return i;
  }

  // ---- sitters: one per category heading. They stand on the table's top edge, left of the filter box; where the
  // box wraps to its own row (small screens) they stand on it. A figure that would touch the heading gives way
  // to a narrower one, or to none.
  var order = [];
  function place() {
    document.querySelectorAll('.cat-head').forEach(function (head, k) {
      var box = head.querySelector('.filter'), h2 = head.querySelector('h2'), table = head.nextElementSibling;
      if (!box || !h2 || !table || !order.length) return;
      var H = head.getBoundingClientRect(), B = box.getBoundingClientRect(), T = h2.getBoundingClientRect(), s = head.querySelector('.cut-sitter');
      if (!H.width) return;
      var wraps = B.top >= T.bottom - 4, input = box.querySelector('input').getBoundingClientRect();
      var right = wraps ? input.right - 4 : B.left - 28, foot = wraps ? input.top : table.getBoundingClientRect().top;
      var room = right - T.right - 12, fits = null;
      for (var i = 0; i < order.length && !fits; i++) {
        var n = order[(k * 3 + i) % order.length], h = Math.min(TALL[n] || 96, wraps ? 78 : 96);
        if (h * CUTS[n][1] / CUTS[n][2] <= room) fits = [n, h];
      }
      if (!fits) { if (s) s.remove(); return; }
      if (!s || s.getAttribute('data-cut') !== fits[0]) {
        if (s) s.remove();
        s = alive(fits[0], '/images/cuts/' + fits[0] + '.webp', CUTS[fits[0]][1], CUTS[fits[0]][2], 'cut cut-sitter');
        head.appendChild(s);
      }
      s.style.height = fits[1] + 'px';
      s.style.right = (H.right - right) + 'px';
      s.style.bottom = (H.bottom - foot) + 'px';
    });
  }

  // ---- the men on the headings move too (user, 2026-12-24). Each is taken apart once: the head is lifted off, the
  // collar behind it painted in, and rows y1–y2 stretch so that he breathes (or squats). head: its outline; under:
  // the part of it that lies on the collar; air: above this row there is only head; neck: what it turns on; front: collar that stays before the chin.
  // Movements are large in the artwork, because a man is 96 px tall on the page.
  var MEN = {
    listener: { rows: [0, 205], air: 92, neck: [166, 150], cream: '#e7ccac',
      head: [[162, -2], [140, 4], [125, 16], [115, 34], [111, 52], [112, 68], [105, 74], [102, 86], [105, 98], [110, 104], [118, 106], [121, 122], [126, 138], [131, 152], [140, 163], [152, 169], [166, 171], [182, 169], [191, 165], [198, 157], [203, 145], [207, 125], [208, 102], [216, 101], [221, 94], [227, 80], [226, 68], [218, 57], [210, 58], [208, 42], [202, 25], [190, 9], [176, 1]],
      under: [[118, 111], [208, 95], [221, 95], [216, 101], [208, 102], [207, 125], [203, 145], [198, 157], [191, 165], [182, 169], [166, 171], [152, 169], [140, 163], [131, 152], [126, 138], [121, 122]],
      shoe: [[131, 484], [145, 489], [165, 491], [182, 489], [195, 483], [200, 492], [203, 506], [200, 519], [185, 531], [165, 538], [143, 541], [122, 538], [108, 530], [103, 518], [105, 508], [112, 498], [120, 491]],
      hem: [[127, 430], [199, 430], [198, 478], [194, 483], [180, 489], [163, 491], [145, 489], [131, 483]] },
    'reader-rock': { rows: [0, 132], air: 69, neck: [190, 105], jaw: true, cream: '#f3e6c8', spine: [190, 159, 54, 23],
      head: [[203, -2], [185, 2], [170, 14], [160, 32], [158, 44], [152, 44], [146, 54], [147, 63], [152, 71], [156, 73], [154, 85], [156, 97], [160, 107], [170, 111], [187, 113], [200, 112], [212, 109], [220, 102], [227, 88], [229, 79], [236, 76], [241, 64], [238, 53], [232, 52], [235, 38], [232, 22], [222, 6]],
      under: [[155, 74], [228, 82], [227, 88], [220, 102], [212, 110], [200, 113], [187, 114], [170, 112], [160, 107], [156, 97], [154, 85]],
      front: [[138, 92], [146, 99], [158, 106], [170, 110], [187, 112], [200, 111], [212, 107], [219, 103], [225, 95], [226, 90], [238, 90], [238, 140], [124, 140], [124, 92]],
      book: [[126, 137], [140, 133], [160, 137], [178, 147], [190, 156], [203, 147], [225, 136], [244, 133], [255, 138], [252, 170], [126, 170]] },
    'reader-table': { rows: [0, 197], air: 78, neck: [183, 120], cream: '#efd3ae', spine: [180, 218, 54, 17],
      head: [[194, -2], [178, 1], [163, 14], [155, 32], [152, 49], [146, 49], [138, 58], [137, 68], [141, 76], [147, 81], [147, 98], [150, 112], [157, 124], [168, 131], [182, 134], [196, 131], [208, 122], [216, 108], [221, 95], [223, 85], [230, 82], [236, 72], [235, 62], [229, 55], [226, 54], [226, 38], [222, 20], [212, 6]],
      under: [[147, 82], [221, 94], [216, 108], [208, 122], [196, 131], [182, 134], [168, 131], [157, 124], [150, 112], [147, 98]],
      book: [[115, 207], [127, 198], [145, 200], [165, 207], [180, 216], [195, 207], [215, 200], [234, 199], [246, 208], [243, 230], [118, 230]] },
    squatter: { rows: [298, 376], air: 85, neck: [208, 140], cream: '#e7d2ae',
      head: [[210, -2], [193, 1], [177, 12], [167, 30], [164, 48], [164, 62], [158, 61], [151, 72], [152, 85], [159, 96], [165, 98], [166, 112], [170, 128], [179, 143], [192, 153], [207, 158], [222, 155], [236, 147], [246, 133], [250, 116], [251, 98], [258, 97], [265, 84], [265, 72], [259, 62], [253, 62], [252, 44], [247, 22], [236, 8], [222, 0]],
      under: [[155, 89], [262, 89], [258, 97], [251, 98], [250, 116], [246, 133], [236, 147], [222, 155], [207, 158], [192, 153], [179, 143], [170, 128], [166, 112], [165, 98], [159, 96]] }
  };

  // ---- the animals in the scene move (user, 2026-12-24). alive() draws a cut on a canvas, moving parts of the
  // artwork itself; numbers are pixels of the cut. The beast walks back and forth, grazes and blinks: his legs are
  // slanted from the hip line, so they never come loose, and the stride sets his speed, so his feet don't slide.
  // The standing cats swing their tails row by row; the sleeping one breathes column by column and flicks an ear.
  // Runs only near the window, at most 30 frames a second; with reduced motion it is the plain picture.
  // The orange cat (Doorway Visitor) swings his tail too, and sends up the three hearts of his poster; the mushroom
  // cloud from the magazine in the same poster comes up behind the hill, billows, and sinks again.
  var TAIL = { 'green-cat': [145, 97, 1], 'lime-cat': [100, 107, 1], 'orange-cat': [279, 171, 1.7] }; // the tail is right of x, above y; how far it swings
  function alive(n, src, W, H, cls) {
    var PAD = 40, UP = n === 'orange-cat' ? 110 : PAD, hearts = [], el = document.createElement('div'), cv = document.createElement('canvas'), c = cv.getContext('2d'), im = new Image();
    var raf = 0, last = 0, t = rnd(0, 9), next = t + rnd(2, 4), blink = -1;
    var tx = 0, dir = -1, face = 1, gait = 0, step = 0, graze = 0, walking = true, until = 0;
    var M = MEN[n], q = M ? 0.5 : 1, L = {}, act = '', since = 0, reps = 0, ramp = 0; // the men are only drawn small: half size will do
    el.className = cls; el.setAttribute('data-cut', n); el.setAttribute('aria-hidden', 'true');
    el.style.aspectRatio = W + ' / ' + H;
    cv.width = Math.ceil((W + 2 * PAD) * q); cv.height = Math.ceil((H + UP) * q);
    cv.style.cssText = 'position:absolute;max-width:none;left:' + -100 * PAD / W + '%;top:' + -100 * UP / H + '%;width:' + 100 * cv.width / q / W + '%;height:' + 100 * cv.height / q / H + '%';
    el.appendChild(cv);
    function part(x, y, w, h, dx, dy) { c.drawImage(im, x, y, w, h, x + (dx || 0), y + (dy || 0), w, h); }
    function clear() { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.scale(q, q); c.translate(PAD, UP); }
    function cut(p) { c.beginPath(); p.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.clip(); }
    function ease(v, to, dt, s) { return v + (to - v) * Math.min(1, dt / s); }

    function beast(dt) {
      var room = el.parentNode.clientWidth, w = el.offsetWidth, home = el.offsetLeft, lo = room * 0.04 - home, hi = room * 0.96 - w - home;
      var v = 84 / 2.6 * w / W; // one stride is 84 px of the cut and takes 2.6 s
      if (walking) {
        face = Math.abs(face + dir) < 0.04 ? -dir : ease(face, -dir, dt, 0.16); // he turns like a paper figure
        if (face === -dir) { tx += dir * v * dt * gait; step += dt / 2.6 * gait; gait = ease(gait, 1, dt, 0.3); }
        if (dir < 0 ? tx <= lo : tx >= hi) { tx = Math.max(lo, Math.min(hi, tx)); walking = false; until = t + rnd(4, 8); }
      } else {
        gait = ease(gait, 0, dt, 0.25);
        if (t > until) { walking = true; dir = tx > (lo + hi) / 2 ? -1 : 1; }
      }
      graze = ease(graze, !walking && until - t > 1.2 ? 1 : 0, dt, 0.5);
      el.style.transform = 'translateX(' + tx.toFixed(2) + 'px) scaleX(' + face.toFixed(3) + ')';
      var bob = -1.5 * gait * Math.abs(Math.sin(step * 2 * Math.PI));
      clear(); c.translate(0, bob);
      part(127, 0, 399, 243); part(526, 0, W - 526, 163); // the trunk
      [[122, 90, 0], [212, 112, 0.5], [324, 115, 0.25], [439, 95, 0.75]].forEach(function (g) {
        var p = (step + g[2]) % 1, q = (p - 0.5) * 2, up = p < 0.5 ? 0 : Math.sin(q * Math.PI);
        var x = (p < 0.5 ? -21 + 84 * p : 21 * Math.cos(q * Math.PI)) * gait;
        c.save(); c.translate(0, 241); c.transform(1, 0, x / 96, 1 - 0.09 * up * gait - bob / 96, 0, 0); c.translate(0, -241);
        part(g[0], 239, g[1], 98); c.restore();
      });
      c.save(); c.translate(529, 173); c.rotate(-0.16 + 0.2 * Math.sin(t * 2.1)); c.translate(-529, -173);
      cut([[512, 158], [W, 158], [W, 240], [541, 240], [526, 198], [512, 190]]); part(512, 158, W - 512, 82); c.restore();
      c.save(); c.translate(133, 163);
      c.rotate(-0.17 * graze + 0.012 * graze * Math.sin(t * 7) + 0.025 * gait * Math.sin(step * 4 * Math.PI)); c.translate(-133, -163);
      cut([[0, 0], [127, 0], [127, 104], [150, 116], [150, 222], [128, 224], [128, 268], [0, 268]]); part(0, 0, 150, 268);
      if (t > next) { blink = t + 0.16; next = t + rnd(2, 6); }
      if (t < blink) { c.fillStyle = '#0d0a08'; c.beginPath(); c.arc(56, 189, 8, 0, 7); c.fill(); }
      c.restore();
    }
    function tail() {
      var x = TAIL[n][0], y = TAIL[n][1], i, k, a = TAIL[n][2] * (9 + 11 * Math.pow(Math.max(0, Math.sin(t * 0.45)), 4)); // now and then a wider swing
      clear(); part(0, 0, W, H); c.clearRect(x, -PAD, W, y + PAD);
      for (i = 0; i < y; i++) { k = (y - i) / y; part(x, i, W - x, 1, a * Math.pow(k, 1.6) * Math.sin(t * 1.7 - 1.4 * k)); }
    }
    function sleep() {
      var x, k, breath = 0.045 * (0.5 - 0.5 * Math.cos(t * 1.5)), ear;
      clear(); part(0, 0, 205, H);
      for (x = 205; x < W; x++) { k = Math.min(1, (x - 205) / 125); k = H * breath * k * k * (3 - 2 * k); c.drawImage(im, x, 0, 1, H, x, -k, 1, H + k); }
      if (t > next + 0.6) next = t + rnd(3, 8);
      if (t > next) {
        ear = 0.28 * Math.sin((t - next) * 21) * (1 - (t - next) / 0.6);
        c.clearRect(134, -PAD, 60, 40 + PAD);
        for (x = 0; x < 40; x++) part(134, x, 60, 1, (40 - x) * ear);
      }
    }
    function heart(p) { // p 0–1: it grows out between the ears, drifts up to the right as in the poster, and shrinks away
      var s = Math.min(1, p / 0.16, (1 - p) / 0.14);
      if (s <= 0) return;
      c.save(); c.translate(56 + 112 * p + 7 * Math.sin(p * 9), 112 - 178 * p); c.rotate(0.12 * Math.sin(p * 11)); c.scale(s, s);
      c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(9, -29, 28, -25, 27, -8); c.bezierCurveTo(26, 5, 9, 14, 0, 25);
      c.bezierCurveTo(-9, 14, -26, 5, -27, -8); c.bezierCurveTo(-28, -25, -9, -29, 0, -14); c.fillStyle = '#fb8aac'; c.fill(); c.restore();
    }
    function purr() { // three to five hearts, then a rest; he shuts his eyes when the first one comes
      tail();
      if (t > next) {
        if (!reps) { reps = 3 + Math.floor(Math.random() * 3); blink = t + 1.5; }
        hearts.push(t); next = t + (--reps ? 1.25 : rnd(6, 10));
      }
      if (t > until) { if (until) blink = Math.max(blink, t + 0.16); until = t + rnd(2, 6); }
      if (t < blink) [48, 93].forEach(function (x) {
        c.fillStyle = '#fb6c17'; c.beginPath(); c.arc(x, 189, 11, 0, 7); c.fill();
        c.strokeStyle = '#14090a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(x, 194, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      });
      hearts = hearts.filter(function (b) { return t - b < 4; });
      hearts.forEach(function (b) { heart((t - b) / 4); });
    }
    function cloud(dt) { // the stem slides up along its own slant; the cap opens at the top of it and never stands still
      var J = [117, 134], k, d, s, x;
      since += dt;
      if (!act) { act = 'wait'; until = 0.7; since = 0; }
      if (since > until) {
        act = { wait: 'up', up: 'hold', hold: 'down', down: 'wait' }[act]; since = 0;
        until = { up: 3.4, hold: rnd(8, 13), down: 3, wait: rnd(3, 7) }[act];
      }
      k = Math.min(1, since / until);
      k = act === 'up' ? 1 - Math.pow(1 - k, 2.4) : act === 'hold' ? 1 : act === 'down' ? 1 - k * k * (3 - 2 * k) : 0;
      clear(); if (!k) return;
      d = 1 - k; s = 0.45 + 0.55 * k; c.translate(-50 * d, 210 * d);
      c.save(); cut([[95, 130], [137, 130], [104, H], [61, H]]); part(55, 128, 90, H - 128); c.restore();
      c.translate(J[0], J[1]); c.scale(s * (1 + 0.012 * Math.sin(t * 1.1)), s); c.translate(-J[0], -J[1]);
      for (x = 0; x < W; x++) { // column by column, so the bulges roll along the top; the underside stays on the stem
        d = 3 + 5 * Math.sin(t * 1.5 - x * 0.045) + 2.5 * Math.sin(t * 0.9 + x * 0.09);
        c.drawImage(im, x, 0, 1, 137, x, -d, 1.6, 137 + d);
      }
    }
    // a man in layers, each a canvas the size of the cut: all but the head (and the shoe), the head, and what covers them
    function layer(draw) { var l = document.createElement('canvas'), g = l.getContext('2d'); l.width = W; l.height = H; draw(g); return l; }
    function trace(g, p) { g.beginPath(); p.forEach(function (a) { g.lineTo(a[0], a[1]); }); g.closePath(); }
    function lift(p, line) { return layer(function (g) { trace(g, p); if (line) { g.lineWidth = 5; g.strokeStyle = '#14090a'; g.stroke(); } g.clip(); g.drawImage(im, 0, 0); }); }
    function apart() {
      L.body = layer(function (g) {
        g.drawImage(im, 0, 0); g.clearRect(0, 0, W, M.air); g.lineWidth = 4; g.lineJoin = 'round';
        [[M.head, M.under, M.cream], [M.shoe, M.shoe, '#14090a']].forEach(function (a) { // take it off, paint in what it hid
          if (!a[0]) return;
          g.globalCompositeOperation = 'destination-out'; trace(g, a[0]); g.fill(); trace(g, a[1]); g.stroke(); // the stroke takes the soft edge too
          g.globalCompositeOperation = 'destination-over'; g.fillStyle = g.strokeStyle = a[2]; trace(g, a[1]); g.fill(); g.stroke();
        });
      });
      L.head = lift(M.head);
      if (M.jaw) L.head = layer(function (g) { // the line of the jaw stayed on the collar: ink it again, behind the face
        g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#14090a';
        g.beginPath(); M.under.slice(1).concat([M.under[0]]).forEach(function (a) { g.lineTo(a[0], a[1]); }); g.stroke();
        g.drawImage(L.head, 0, 0);
      });
      ['front', 'book', 'hem'].forEach(function (k) { if (M[k]) L[k] = lift(M[k]); });
      if (M.shoe) L.shoe = lift(M.shoe, true);
    }
    function rows(l, up) { // everything above row y2 rises by up; the slices overlap by a pixel, so no seam shows
      var a = M.rows[0], b = M.rows[1];
      c.drawImage(l, 0, b - 1, W, H - b + 1, 0, b - 1, W, H - b + 1);
      c.drawImage(l, 0, a, W, b - a, 0, a - up, W, b - a + up);
      if (a) c.drawImage(l, 0, 0, W, a + 1, 0, -up, W, a + 1);
    }
    function turn(k) { // a page stands up out of the book and falls to the left; the book covers its foot
      var S = M.spine, a = Math.PI * k, x = S[0] + S[2] * Math.cos(a), y = S[1] - S[3] - 38 * Math.sin(a), bend = S[0] + S[2] * 0.5 * Math.cos(a) + 16 * Math.sin(a);
      c.beginPath(); c.moveTo(S[0], S[1]); c.quadraticCurveTo(bend, y - 4, x, y); c.lineTo(x, S[1] - S[3] + 22); c.lineTo(S[0], S[1] + 6); c.closePath();
      c.fillStyle = '#f6ead2'; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = '#1a0d0c'; c.stroke();
    }
    function man(dt) {
      var breath = 0.5 - 0.5 * Math.cos(t * 1.4), up = 7 * breath, nod = 0, tilt = 0, foot = 0, page = -1, p, k, y = M.neck[1];
      since += dt;
      if (n === 'listener') { // nods and taps his foot to something on the laptop, with a rest now and then
        gait = ease(gait, t % 17 < 12 ? 1 : 0, dt, 0.5);
        p = t * 1.45; k = Math.pow(0.5 + 0.5 * Math.cos(p * 2 * Math.PI), 2);
        nod = 15 * k * gait; tilt = 0.07 * Math.sin(p * Math.PI) * gait; foot = 0.19 * (1 - k) * gait;
      } else if (n === 'squatter') { // three to five squats, then he gets his breath back
        if (!reps && t > next) { reps = 3 + Math.floor(Math.random() * 3); since = 0; }
        if (reps && since > reps * 1.9) { reps = 0; next = t + rnd(4, 7); }
        k = reps ? 0.5 - 0.5 * Math.cos(since / 1.9 * 2 * Math.PI) : 0;
        up = 34 * k + 5 * breath; nod = 6 * (1 - breath) - 5 * k;
      } else { // the readers follow the lines, turn a page, or drop off and wake with a start
        if (!act && t > next) { act = Math.random() < (n === 'reader-rock' ? 0.55 : 0.25) ? 'doze' : 'page'; since = 0; }
        tilt = 0.045 * Math.sin(t * 1.1);
        if (act === 'page') { page = since / 0.9; if (page >= 1) { page = -1; act = ''; } }
        if (act === 'doze') {
          // he wakes in a quarter of a second. The head never springs above its rest: it is cut off at the chin, and
          // that would show. Only the tilt swings a little past
          p = Math.max(0, since - 4.4); k = p ? (1 + 15 * p) * Math.exp(-15 * p) : Math.pow(Math.min(1, since / 3.6), 1.7);
          nod = 15 * k; tilt = tilt * (1 - k) + 0.09 * (p ? Math.exp(-6 * p) * Math.cos(9 * p) : k);
          if (since > 5.6) act = '';
        }
        if (!act && t > next) next = t + rnd(2, 5);
      }
      ramp = Math.min(1, ramp + dt / 1.2); up *= ramp; nod *= ramp; tilt *= ramp; foot *= ramp; // from the still picture into the movement, without a jump
      clear(); rows(L.body, up);
      if (foot) { c.save(); c.translate(198, 525); c.rotate(foot); c.drawImage(L.shoe, -198, -525); c.restore(); c.drawImage(L.hem, 0, 0); }
      else if (L.shoe) c.drawImage(L.shoe, 0, 0);
      k = y < M.rows[0] ? up : up * (M.rows[1] - y) / (M.rows[1] - M.rows[0]); // how far the neck itself rose
      c.save(); c.translate(M.neck[0], y - k + nod); c.rotate(tilt); c.drawImage(L.head, -M.neck[0], -y); c.restore();
      if (L.front) rows(L.front, up);
      if (page >= 0) { turn(page * page * (3 - 2 * page)); c.drawImage(L.book, 0, 0); }
    }
    function frame(now) {
      raf = 0;
      if (!el.isConnected) return;
      var dt = (now - last) / 1000;
      if (dt > 0.03) { last = now; dt = Math.min(dt, 0.1); t += dt; if (M) man(dt); else if (n === 'beast') beast(dt); else if (n === 'mushroom') cloud(dt); else if (n === 'orange-cat') purr(); else if (TAIL[n]) tail(); else sleep(); }
      raf = requestAnimationFrame(frame);
    }
    im.onload = function () {
      clear(); part(0, 0, W, H);
      if (calm.matches || !window.IntersectionObserver) { if (n === 'orange-cat') [0.2, 0.5, 0.8].forEach(heart); return; }
      if (n === 'mushroom') clear(); // it is still behind the hill
      if (M) { apart(); man(0); } // the men start as put together again, so nothing changes when they begin to move
      var io = new IntersectionObserver(function (e) {
        if (!el.isConnected) { io.disconnect(); return; }
        if (e[e.length - 1].isIntersecting) { if (!raf) raf = requestAnimationFrame(frame); }
        else { cancelAnimationFrame(raf); raf = 0; }
      }, { rootMargin: '100px' });
      io.observe(el);
    };
    im.src = src;
    return el;
  }
  // ---- the seaside set (user, 2026-12-24: four sheets of loose parts). shore() draws one scene on one canvas out of
  // shore.webp: a turning sun, hills, a boat on two rows of waves, and on the land a tent that blinks, a tree and the
  // blue dog, put together from body, head and tail. He walks, stops, wags, and looks up when the rocket plane comes.
  // Sizes are in units of a hundredth of the scene's height, so a wide scene only shows more sea. PART comes from the
  // kit's cutouts.py: x, y, width, height in the picture.
  function shore(el, src, cls) {
    var PART = { tree: [0, 0, 256, 291],
      tent: [260, 0, 459, 273], sun: [723, 0, 278, 271], boat: [0, 295, 276, 230], hills: [0, 529, 1087, 178], rocket: [0, 711, 332, 161], open: [336, 711, 237, 151], body: [577, 711, 195, 136], half: [776, 711, 242, 134], shut: [0, 876, 242, 131], head: [246, 876, 125, 108], land: [0, 1011, 1091, 102],
      open2: [0, 1117, 104, 82], half2: [108, 1117, 106, 74], near: [218, 1117, 588, 71], shut2: [814, 1117, 104, 71], tail: [922, 1117, 72, 69], far: [0, 1203, 618, 55] };
    var cv = document.createElement('canvas'), c = cv.getContext('2d'), im = new Image(), label = el.querySelector('span');
    var W = 300, u = 1, k = 1, land = 100, wide = 198, rise = 0, raf = 0, last = 0, t = rnd(0, 60), dip = [16, 121, 167][Math.floor(rnd(0, 3))], boat = rnd(0.2, 0.45);
    var next = t + rnd(1, 3), lids = [], fly = -1, comes = t + rnd(2, 5), high = 12;
    var x = 0.4, dir = 1, face = -1, gait = 0, step = 0, up = 0, walking = true, until = 0; // the dog; x is 0–1 of his way
    cv.className = cls; cv.setAttribute('aria-hidden', 'true');
    function size() {
      var w = el.clientWidth, h = el.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 1800 / w);
      if (!w || !h) return false;
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      u = cv.height / 100; W = cv.width / u; k = Math.min(1, 0.4 + W / 500); // a narrow scene: smaller pieces
      wide = W * (W < 200 ? 0.74 : 0.66); land = W - wide; rise = W < 200 ? 12 : 0; // narrow: a higher shore, so the tent stands clear of the caption
      return true;
    }
    // part n with its point (ax, ay) at (x, y); s = units per pixel of the picture
    function put(n, x, y, s, ax, ay, turn, slant) {
      var p = PART[n];
      c.save(); c.translate(x, y); if (turn) c.rotate(turn); if (slant) c.transform(1, 0, slant, 1, 0, 0); c.scale(s, s);
      c.drawImage(im, p[0], p[1], p[2], p[3], -ax, -ay, p[2], p[3]); c.restore();
    }
    function row(n, y, s, off) { // a strip that repeats; two pixels of the next one lie under each seam
      var p = PART[n], w = p[2] * s, i = -((off % w + w) % w);
      for (; i < W; i += w) c.drawImage(im, p[0], p[1], p[2] + 2, p[3], i, y, w + 2 * s, p[3] * s);
    }
    function lid() { // 0 open, 1 half, 2 shut: a blink, or now and then a doze
      if (t > next) {
        lids = fly < 0 && Math.random() < 0.25 ? [[1, 1.3], [2, 2], [1, 0.5]] : [[1, 0.07], [2, 0.12], [1, 0.07]];
        lids.at = t; next = t + rnd(2.5, 6) + lids[1][1];
      }
      for (var i = 0, a = t - lids.at; i < lids.length; i++) { if (a < lids[i][1]) return lids[i][0]; a -= lids[i][1]; }
      return 0;
    }
    function tent() {
      var s = 0.1355 * k, x = land + wide * 0.34, y = 94.5 - rise, l = lid();
      var front = [['open', 118, 92], ['half', 120, 68], ['shut', 120, 62]][l], side = [['open2', 51, 50], ['half2', 53, 39], ['shut2', 52, 31]][l];
      put('tent', x, y, s, 230, 266);
      put(front[0], x + 29 * s, y - 116 * s, s, front[1], front[2]);
      put(side[0], x - 163 * s, y - 84 * s, s * 0.64, side[1], side[2]);
    }
    function dog(dt) {
      var s = 0.112 * k, w = 270 * s, stop = label ? (label.offsetLeft + label.offsetWidth) * 100 / el.clientHeight + 3 : 0;
      var lo = Math.max(land + wide * 0.08, stop) + w / 2, room = Math.max(1, W - 3 - w / 2 - lo), v = 52 / 0.95 * s;
      face = dir > 0 ? Math.min(1, face + dt / 0.14) : Math.max(-1, face - dt / 0.14); // he turns like a paper figure, and always all the way round
      if (walking) {
        if (face === dir) { gait += (1 - gait) * Math.min(1, dt / 0.25); x += dir * v * dt * gait / room; step += dt / 0.95 * gait; }
        if (dir < 0 ? x <= 0 : x >= 1) { x = Math.max(0, Math.min(1, x)); walking = false; until = t + rnd(3, 6); } // only the end he walks towards stops him
        else if (fly >= 0 && fly < 0.5) { walking = false; until = t + rnd(5, 8); }
      } else {
        gait += -gait * Math.min(1, dt / 0.2);
        if (t > until) { walking = true; dir = x < 0.05 ? 1 : x > 0.95 ? -1 : Math.random() < 0.7 ? dir : -dir; }
      }
      up += ((!walking && fly >= 0 ? 0.42 : 0) - up) * Math.min(1, dt / 0.3);
      var bob = 1.4 * gait * Math.abs(Math.sin(step * 2 * Math.PI)), wag = walking ? 0.14 * Math.sin(t * 6) : 0.34 * Math.sin(t * 17), p = PART.body;
      c.save(); c.translate(lo + x * room, 98.6); c.scale(-face * s, s); c.translate(-88, -136); // drawn facing left
      put('tail', 184, 42 - bob, 1, 12, 56, wag);
      [[0, 49, 0], [49, 49, 0.5], [98, 52, 0.25], [150, 45, 0.75]].forEach(function (g) {
        var q = (step + g[2]) % 1, a = (q - 0.5) * 2, lift = q < 0.5 ? 0 : Math.sin(a * Math.PI), foot = (q < 0.5 ? -13 + 52 * q : 13 * Math.cos(a * Math.PI)) * gait;
        c.save(); c.translate(0, 85 - bob); c.transform(1, 0, foot / 51, 1 - 0.13 * lift * gait + bob / 51, 0, 0);
        c.drawImage(im, p[0] + g[0], p[1] + 85, g[1], 51, g[0], 0, g[1], 51); c.restore();
      });
      c.drawImage(im, p[0], p[1], p[2], 86, 0, -bob, p[2], 86);
      put('head', 19.5, 25 - bob, 1, 96, 68, up + 0.03 * Math.sin(t * 1.3) + 0.05 * gait * Math.sin(step * 4 * Math.PI));
      c.restore();
    }
    function draw(dt) {
      var bx, s = 0.13 * k;
      c.setTransform(u, 0, 0, u, 0, 0);
      c.fillStyle = '#fc0201'; c.fillRect(0, 0, W, 100);
      put('sun', W * 0.25, 23, 0.13 * (0.5 + k / 2) * (1 + 0.015 * Math.sin(t * 2)), 141, 135, t * 0.1);
      row('hills', 16.6, 0.168, dip - W * 0.25); // a dip in the ridge lies under the sun
      c.fillStyle = '#46027e'; c.fillRect(0, 46.4, W, 54);
      row('far', 57 + 0.5 * Math.sin(t * 0.9), 0.135, -t * 0.9);
      c.fillStyle = '#551787'; c.fillRect(0, 63.5, W, 37);
      boat -= dt * 2 / (W + 44); if (boat < 0) boat += 1; // out on the left, in again on the right, behind the tent
      bx = boat * (W + 44) - 22;
      put('boat', bx, 79 + 0.8 * Math.sin(t * 1.1), s, 138, 224, 0.045 * Math.sin(t * 1.1 - 0.9));
      row('near', 73 + 0.7 * Math.sin(t * 0.7), 0.13, t * 3);
      c.fillStyle = '#511483'; c.fillRect(0, 81.2, W, 19);
      if (fly >= 0) {
        fly += dt * 24 / (W + 40); if (fly > 1) { fly = -1; comes = t + rnd(9, 20); }
        else put('rocket', fly * (W + 40) - 20, high + 0.7 * Math.sin(t * 2.6), 0.094 * (0.5 + k / 2), 166, 80, 0.03 * Math.sin(t * 1.7) - 0.05);
      } else if (t > comes) { fly = 0; high = rnd(9, 14); }
      var p = PART.land; c.drawImage(im, p[0], p[1], p[2], p[3], land, 81 - rise, wide + 0.5, 19.2 + rise);
      put('tree', land + wide * 0.81, 91.5 - rise, 0.16 * k, 128, 286, 0, 0.035 * Math.sin(t * 0.9) + 0.012 * Math.sin(t * 2.3));
      tent();
      dog(dt);
    }
    function frame(now) {
      raf = 0;
      if (!cv.isConnected) return;
      var dt = (now - last) / 1000;
      if (dt > 0.03) { last = now; dt = Math.min(dt, 0.1); t += dt; if (size()) draw(dt); }
      raf = requestAnimationFrame(frame);
    }
    im.onload = function () {
      if (!cv.isConnected) return;
      if (calm.matches || !window.IntersectionObserver) { // one still picture, drawn again only when its size changes
        walking = false; until = 1e9; next = 1e9; fly = 0.62; x = 0.5; if (size()) draw(0);
        if (window.ResizeObserver) new ResizeObserver(function (e, o) { if (!cv.isConnected) o.disconnect(); else if (size()) draw(0); }).observe(el);
        return;
      }
      if (size()) draw(0);
      var io = new IntersectionObserver(function (e) {
        if (!cv.isConnected) { io.disconnect(); return; }
        if (e[e.length - 1].isIntersecting) { if (!raf) raf = requestAnimationFrame(frame); }
        else { cancelAnimationFrame(raf); raf = 0; }
      }, { rootMargin: '100px' });
      io.observe(el);
    };
    im.src = src;
    return cv;
  }

  var ANIMALS = ['beast', 'beast', 'cat', 'green-cat', 'lime-cat', 'orange-cat', 'orange-cat']; // the scene always has one; the beast and the orange cat come twice as often

  // ---- the scene: a dealt poster's flat sky, hill and road, with an eye, a flyer and an animal that moves. The link's own text
  // stays as its caption.
  function tone(hex) { // a rough hue name, only to keep a figure off its own colour
    var v = parseInt(hex.slice(1), 16), r = v >> 16, g = v >> 8 & 255, b = v & 255;
    return b > r && b > g ? (r > 100 ? 'purple' : 'blue') : g > r ? 'green' : g > 180 ? 'yellow' : g > 80 ? 'orange' : 'red';
  }
  function scene(el, n, boom) {
    if (!el.offsetWidth) return; // the poster page hides it
    el.querySelectorAll('.cut, svg').forEach(function (x) { x.remove(); });
    if (n === 'shore' || (!n && Math.random() < 0.5)) { // every other scene is the seaside
      el.style.setProperty('--sky', '#fc0201'); el.classList.remove('cut-left');
      el.insertBefore(shore(el, '/images/cuts/shore.webp', 'cut cut-shore'), el.firstChild);
      return;
    }
    if (boom === undefined) boom = Math.random() < 0.5; // half the scenes have the mushroom cloud, in the flyer's place
    var fig = n || pick(ANIMALS), g = pick(GROUNDS.filter(function (g) {
      return [fig].concat(boom ? 'mushroom' : []).every(function (f) { return HUE[f] !== tone(g[0]) && HUE[f] !== tone(g[1]); });
    }));
    var sky = tone(g[0]), hill = tone(g[1]), left = Math.random() < 0.5, other = left ? 'right' : 'left';
    var ok = function (n) { return HUE[n] !== sky && HUE[n] !== hill; };
    el.style.setProperty('--sky', g[0]);
    el.classList.toggle('cut-left', left);
    var ink = 'stroke="#111" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
    el.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + (g[2] ? 'M-5 74 C15 60 32 58 50 63 S84 72 105 58 V105 H-5Z' : 'M-5 74 H105 V105 H-5Z') + '" fill="' + g[1] + '" ' + ink + '/>' +
      (g[2] ? '<path d="M50.5 63.2 C56 68 43 70 45 76 S62 84 50 105 H33 C46 88 33 82 38 74 S51 68 48.8 62.9Z" fill="' + g[2] + '" ' + ink + '/>' : '') + '</svg>');
    var a = alive(fig, '/images/cuts/' + fig + '.webp', CUTS[fig][1], CUTS[fig][2], 'cut cut-fig' + (CUTS[fig][1] > CUTS[fig][2] ? ' cut-wide' : ''));
    var b = img(pick(names('hang')), 'cut-eye', true), c = boom ? null : img(pick(names('fly').filter(ok)), 'cut-air', true);
    a.style[left ? 'left' : 'right'] = '6%'; b.style[other] = '6%'; if (c) c.style[other] = rnd(44, 48) + '%';
    [b, c, a].forEach(function (i) { if (i) el.appendChild(i); });
    if (boom) el.insertBefore(alive('mushroom', '/images/cuts/mushroom.webp', CUTS.mushroom[1], CUTS.mushroom[2], 'cut cut-boom'), el.firstChild); // behind the hill
  }

  // ---- the flyer: every 25–70 s one crosses the header, above the glass and behind the name and the reel
  var mast = document.querySelector('.mast'), sky = null, now = null;
  function fly(n) {
    if (!mast || calm.matches) return;
    if (!sky) {
      sky = document.createElement('div'); sky.className = 'cut-sky'; sky.setAttribute('aria-hidden', 'true');
      var glass = mast.querySelector('.mast-glass');
      mast.insertBefore(sky, glass ? glass.nextSibling : mast.firstChild);
    }
    if (now) now.remove();
    n = n || pick(names('fly'));
    var i = now = img(n, 'cut-flyer'), w = sky.clientWidth, back = n === 'plane' || (n === 'saucer' && Math.random() < 0.5);
    var tilt = n === 'orange-plane' ? ' rotate(-18deg)' : '', at = function (x) { return { transform: 'translateX(' + x + 'px)' + tilt }; };
    i.style.top = rnd(30, 52) + '%'; // from half behind the name to just under it
    sky.appendChild(i);
    i.animate(back ? [at(w + 20), at(-160)] : [at(-160), at(w + 20)], { duration: Math.max(18000, w * 32), easing: 'linear', fill: 'both' })
      .onfinish = function () { i.remove(); if (now === i) now = null; };
    return n;
  }
  (function next(ms) {
    setTimeout(function () { if (!document.hidden && !now) fly(); next(rnd(25000, 70000)); }, ms);
  })(rnd(4000, 12000));

  // ---- the parachutist (user, 2026-12-24: back, but only now and then on Shuffle; he used to follow the scroll). About
  // one Shuffle in four drops him: he swings down the window once and is gone. In the right margin where there is
  // one, else small and behind the text.
  var chute = null;
  function drop() {
    if (chute || calm.matches) return;
    var i = chute = img('parachutist', 'cut-chute'), wide = document.documentElement.clientWidth, m = document.querySelector('main') || document.body;
    var gap = wide - m.getBoundingClientRect().right, side = gap >= 84, w = side ? Math.min(92, gap - 28) : 44, h = w * CUTS.parachutist[2] / CUTS.parachutist[1];
    var from = -h - 20, to = innerHeight + 20, steps = [], k, s;
    if (!side) i.classList.add('cut-behind');
    i.style.width = w + 'px';
    i.style.left = (side ? wide - gap / 2 - w / 2 : wide - w - 84) + 'px'; // narrow: left of the format badges
    for (k = 0; k <= 48; k++) {
      s = Math.sin(k / 48 * 7 * Math.PI);
      steps.push({ transform: 'translate3d(' + (s * 7).toFixed(1) + 'px,' + (from + (to - from) * k / 48).toFixed(1) + 'px,0) rotate(' + (s * -7).toFixed(2) + 'deg)' });
    }
    function gone() { i.remove(); if (chute === i) chute = null; }
    i.onerror = gone;
    i.onload = function () {
      document.body.appendChild(i);
      i.animate(steps, { duration: Math.max(9000, (to - from) * 14), easing: 'linear', fill: 'both' }).onfinish = gone;
    };
  }

  function deal() {
    order = shuffle(names('sit'));
    place();
    document.querySelectorAll('.cut-scene').forEach(function (el) { scene(el); });
  }
  window.lcCuts = { deal: deal, fly: fly, drop: drop, place: place, sit: function (n) { order = [n]; place(); }, scene: function (n, boom) { document.querySelectorAll('.cut-scene').forEach(function (el) { scene(el, n, boom); }); } };
  deal();
  document.querySelectorAll('.shuffle').forEach(function (b) { b.addEventListener('click', function () { deal(); if (Math.random() < 0.25) drop(); }); });
  // the dealt faces change the heading's and the box's widths: measure again whenever they do
  addEventListener('resize', place);
  if (document.fonts) document.fonts.ready.then(place);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(place);
    document.querySelectorAll('.cat-head, .cat-head h2, .cat-head .filter').forEach(function (el) { ro.observe(el); });
  }
})();

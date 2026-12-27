/* Cuts layer (2026-12-24, see /stylesheets/cuts.css): figures cut from the posters, dealt like the faces.
   Files: /images/cuts/<name>.webp. CUTS and GROUNDS are copied from the web-effect kit's
   kit/posters/cuts.json, which its cutouts.py writes along with the files.
   window.lcCuts: deal() again, fly(name) sends one across the header, drop() the parachutist, place() re-measures the sitters, sit(name)
   puts that figure on the headings,
   scene('beast'|'cat'|'green-cat'|'lime-cat'|'orange-cat') deals the scene with that animal, scene(name, true) with the mushroom cloud too, scene('shore') the seaside, scene('camp') the tent's day, scene('sail') the sail on its scroll. */
(function () {
  // name: [role, width, height]. sit = stands on a rule; scene = the same, but black, so only on a coloured
  // scene; fly = crosses the sky; drop = comes down the window; hang = the big eyes; rise = comes up behind the hill;
  // set = the parts of a painted scene (the seaside, the tent's day, the sail)
  var CUTS = { cat: ['sit', 560, 215], 'reader-table': ['sit', 360, 485], beast: ['scene', 560, 343], 'reader-rock': ['sit', 360, 391],
    squatter: ['sit', 400, 459], 'green-cat': ['sit', 200, 216], 'lime-cat': ['sit', 200, 293], listener: ['sit', 360, 548],
    plane: ['fly', 300, 168], 'orange-plane': ['fly', 300, 176], saucer: ['fly', 260, 112], parachutist: ['drop', 200, 329],
    'striped-eye': ['hang', 640, 338], 'speaker-eye': ['hang', 560, 568], 'pink-eye': ['hang', 480, 219],
    'orange-cat': ['sit', 360, 405], 'eye-cloud': ['rise', 540, 458],
    rocket: ['fly', 300, 145], shore: ['set', 1100, 1258], camp: ['set', 1100, 1504], sail: ['set', 1100, 1287] };
  // sky, hill, road (null = a flat floor), sampled from each poster
  var GROUNDS = [['#fa650e', '#91c35e', '#ec352c'], ['#4a207f', '#91c35e', '#ec352c'], ['#fcd911', '#e62222', '#f66615'],
    ['#67861f', '#2d6bbe', '#fcb917'], ['#942ac9', '#9792a9', null]];
  var HUE = { cat: 'blue', plane: 'blue', beast: 'black', 'orange-plane': 'orange', 'green-cat': 'green', 'lime-cat': 'green', 'orange-cat': 'orange', 'eye-cloud': 'orange', rocket: 'yellow' };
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
    listener: { rows: [0, 205], air: 92, neck: [166, 150], cream: '#e7ccac', pen: 3.3,
      chin: [[117, 97], [120, 110], [124, 126], [129, 143], [137, 157], [148, 165.5], [163, 169.5], [176, 168.5], [187, 164], [195, 155], [201, 142], [204, 128], [206, 108], [206.5, 94]],
      head: [[162, -2], [140, 4], [125, 16], [115, 34], [111, 52], [112, 68], [105, 74], [102, 86], [105, 98], [110, 104], [118, 106], [121, 122], [126, 138], [131, 152], [140, 163], [152, 169], [166, 171], [182, 169], [191, 165], [198, 157], [203, 145], [207, 125], [208, 102], [216, 101], [221, 94], [227, 80], [226, 68], [218, 57], [210, 58], [208, 42], [202, 25], [190, 9], [176, 1]],
      under: [[118, 111], [208, 95], [221, 95], [216, 101], [208, 102], [207, 125], [203, 145], [198, 157], [191, 165], [182, 169], [166, 171], [152, 169], [140, 163], [131, 152], [126, 138], [121, 122]],
      shoe: [[131, 484], [145, 489], [165, 491], [182, 489], [195, 483], [200, 492], [203, 506], [200, 519], [185, 531], [165, 538], [143, 541], [122, 538], [108, 530], [103, 518], [105, 508], [112, 498], [120, 491]],
      hem: [[127, 430], [199, 430], [198, 478], [194, 483], [180, 489], [163, 491], [145, 489], [131, 483]] },
    'reader-rock': { rows: [0, 132], air: 69, neck: [190, 105], cream: '#f3e6c8', spine: [190, 159, 54, 23],
      head: [[203, -2], [185, 2], [170, 14], [160, 32], [158, 44], [152, 44], [146, 54], [147, 63], [152, 71], [156, 72], [155.5, 78], [155.5, 90], [157.5, 100], [160.5, 108], [172, 111], [186, 112], [200, 111], [213, 108], [218.5, 100], [223, 90], [226, 79], [229, 79], [236, 76], [241, 64], [238, 53], [232, 52], [235, 38], [232, 22], [222, 6]],
      // his jaw goes down inside the collar: both sides of it, the collar's inner and outer rim (x, y, rx, ry, slant), and what of the head lies on the collar
      jaw: { left: [[156.5, 72], [155.4, 79], [155.4, 89], [157.4, 100], [160.5, 108]], right: [[227.5, 74], [226, 80], [222.8, 90], [218.4, 100], [213, 108]], rim: [183, 93.6, 42.6, 20.4, 0.05], ring: [182, 94, 52.5, 30, 0.05],
        off: [[[149, 60], [230, 60], [230, 84], [222, 98], [158, 98], [153, 84], [153, 74], [149, 72]], [[226, 50], [243, 50], [243, 76], [234, 80.5], [226, 80.5]]] },
      book: [[126, 137], [140, 133], [160, 137], [178, 147], [190, 156], [203, 147], [225, 136], [244, 133], [255, 138], [252, 170], [126, 170]] },
    'reader-table': { rows: [0, 197], air: 78, neck: [183, 120], cream: '#efd3ae', pen: 2.7,
      chin: [[149.5, 72], [148, 80], [147.7, 90], [148.5, 104], [152, 114], [158, 123], [167, 129.5], [176, 132.4], [184, 132.6], [194, 130.4], [204, 124.5], [212, 114.5], [217, 103], [220.5, 91], [222, 83]], spine: [180, 218, 54, 17],
      head: [[194, -2], [178, 1], [163, 14], [155, 32], [152, 49], [146, 49], [138, 58], [137, 68], [141, 76], [147, 81], [147, 98], [150, 112], [157, 124], [168, 131], [182, 134], [196, 131], [208, 122], [216, 108], [221, 95], [223, 85], [230, 82], [236, 72], [235, 62], [229, 55], [226, 54], [226, 38], [222, 20], [212, 6]],
      under: [[147, 82], [221, 94], [216, 108], [208, 122], [196, 131], [182, 134], [168, 131], [157, 124], [150, 112], [147, 98]],
      book: [[115, 207], [127, 198], [145, 200], [165, 207], [180, 216], [195, 207], [215, 200], [234, 199], [246, 208], [243, 230], [118, 230]] },
    squatter: { rows: [298, 376], air: 85, neck: [208, 140], cream: '#e7d2ae', pen: 3.6,
      chin: [[166.3, 87], [166.5, 100], [167.5, 118], [171.5, 133], [179, 144.5], [190, 152.5], [203, 156], [213, 156], [227, 152.5], [238, 143.5], [245.5, 130], [248.5, 115], [249.5, 100], [250, 87]],
      head: [[210, -2], [193, 1], [177, 12], [167, 30], [164, 48], [164, 62], [158, 61], [151, 72], [152, 85], [159, 96], [165, 98], [166, 112], [170, 128], [179, 143], [192, 153], [207, 158], [222, 155], [236, 147], [246, 133], [250, 116], [251, 98], [258, 97], [265, 84], [265, 72], [259, 62], [253, 62], [252, 44], [247, 22], [236, 8], [222, 0]],
      under: [[155, 89], [262, 89], [258, 97], [251, 98], [250, 116], [246, 133], [236, 147], [222, 155], [207, 158], [192, 153], [179, 143], [170, 128], [166, 112], [165, 98], [159, 96]] }
  };

  // ---- the animals in the scene move (user, 2026-12-24). alive() draws a cut on a canvas, moving parts of the
  // artwork itself; numbers are pixels of the cut. The beast walks back and forth, grazes and blinks: his legs are
  // slanted from the hip line, so they never come loose, and the stride sets his speed, so his feet don't slide.
  // The standing cats swing their tails row by row; the sleeping one breathes column by column and flicks an ear.
  // Runs only near the window, at most 30 frames a second; with reduced motion it is the plain picture.
  // The orange cat (Doorway Visitor) swings his tail too, and sends up the three hearts of his poster. The mushroom
  // cloud (Goldfish; user, 2026-12-27, before that the plain one from the magazine in Doorway Visitor) comes up behind the hill, opens its
  // eye, looks at the animal and at us, billows, blinks, shuts its eye and sinks again.
  var TAIL = { 'green-cat': [145, 97, 1], 'lime-cat': [100, 107, 1], 'orange-cat': [279, 171, 1.7] }; // the tail is right of x, above y; how far it swings
  function alive(n, src, W, H, cls) {
    var PAD = 40, UP = n === 'orange-cat' || n === 'eye-cloud' ? 110 : PAD, hearts = [], el = document.createElement('div'), cv = document.createElement('canvas'), c = cv.getContext('2d'), im = new Image();
    var raf = 0, last = 0, t = rnd(0, 9), next = t + rnd(2, 4), blink = -1;
    var tx = 0, dir = -1, face = 1, gait = 0, step = 0, graze = 0, walking = true, until = 0;
    var M = MEN[n], q = M ? 0.5 : 1, L = {}, act = '', since = 0, reps = 0, ramp = 0, lid = 0, gx = 0, gy = 0, aim = 0, turnAt = 0; // the men are only drawn small: half size will do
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
    // the cloud, k up (0–1), its lid open (0–1), looking to gx, gy (-1 to 1), its rays at ray (0–1, none: 0). The eye is drawn here,
    // with the poster's numbers: the lid and its lashes come down to the lower line, and the lashes turn over on the way
    function puff(k, lid, gx, gy, ray) {
      var J = 266, N = 378, s = 0.4 + 0.6 * k, x, d, u, top = 243 - 186 * lid, at = function (x) { return 3 + 6 * Math.sin(t * 1.5 - x * 0.024) + 3 * Math.sin(t * 0.9 + x * 0.047); };
      function lids(a, b) { c.beginPath(); c.moveTo(126, 163); c.quadraticCurveTo(274, a, 407, 155); if (b) c.quadraticCurveTo(274, b, 126, 163); }
      clear(); if (!k) return;
      c.translate(0, (1 - k) * H * 1.05); c.translate(J, N); c.scale(s, 1); c.translate(-J, -N);
      part(0, N - 1, W, H - N + 1); // the stem
      c.translate(J, N); c.scale(1 + 0.012 * Math.sin(t * 1.1), s); c.translate(-J, -N);
      for (x = 0; x < W; x += 2) { d = at(x); c.drawImage(im, x, 0, 2, N, x, -d, Math.min(3, W - x), N + d); } // column by column, so the bulges roll along the top; the underside stays on the stem
      c.save(); c.translate(0, -0.58 * at(J)); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#14100e'; c.lineWidth = 4;
      if (lid > 0.04) {
        c.save(); lids(top, 243); c.clip(); c.fillStyle = '#f0e7e1'; c.fillRect(100, 90, 330, 130);
        c.beginPath(); c.arc(266 + 76 * gx, 155 + 7 * gy, 55, 0, 7); c.fillStyle = '#2aac9d'; c.fill(); c.stroke();
        c.beginPath(); c.arc(266 + 107 * gx, 155 + 25 * gy, 24, 0, 7); c.fillStyle = '#5a1b42'; c.fill(); c.stroke(); c.restore();
      }
      lids(top, lid > 0.04 ? 243 : 0); c.stroke();
      c.beginPath();
      [[0.065, -22, -20], [0.15, -20, -25], [0.235, -12, -33], [0.36, -12, -35], [0.45, -3, -37], [0.565, 4, -37], [0.67, 14, -34], [0.77, 20, -33], [0.875, 21, -31], [0.955, 25, -29]].forEach(function (l) {
        u = l[0]; x = 126 * (1 - u) * (1 - u) + 548 * u * (1 - u) + 407 * u * u; d = 163 * (1 - u) * (1 - u) + 2 * top * u * (1 - u) + 155 * u * u;
        c.moveTo(x, d); c.lineTo(x + l[1] * (0.6 + 0.4 * lid), d + l[2] * (1.6 * lid - 0.6));
      });
      c.stroke(); c.restore();
      if (ray) { // they shoot outwards and shrink away from the inside
        c.lineCap = 'butt'; c.lineWidth = 8; c.beginPath();
        [[51, 80, 9, 62], [106, 22, 72, -15], [295, -18, 295, -63], [392, -1, 425, -38], [459, 40, 501, 11]].forEach(function (l) {
          var a = Math.max(0, 2 * ray - 1), b = Math.min(1, 2.6 * ray);
          c.moveTo(l[0] + (l[2] - l[0]) * a, l[1] + (l[3] - l[1]) * a); c.lineTo(l[0] + (l[2] - l[0]) * b, l[1] + (l[3] - l[1]) * b);
        });
        c.stroke();
      }
    }
    function cloud(dt) {
      var k, open, A, B, f, x = 0, y = 0;
      since += dt;
      if (!act) { act = 'wait'; until = 0.7; since = 0; }
      if (since > until) {
        act = { wait: 'up', up: 'hold', hold: 'down', down: 'wait' }[act]; since = 0;
        until = { up: 2.8, hold: rnd(11, 16), down: 3, wait: rnd(2, 4) }[act];
        if (act === 'hold') { aim = 0; turnAt = t + 1.5; next = t + rnd(3, 5); } // it wakes looking at us
      }
      k = since / until;
      k = act === 'up' ? 1 - Math.pow(1 - k, 2.4) : act === 'hold' ? 1 : act === 'down' ? 1 - k * k * (3 - 2 * k) : 0;
      open = act === 'hold' && since > 0.3 && until - since > 1;
      if (open && t > next) { blink = t + 0.14; next = t + rnd(2, 5); }
      lid = ease(lid, open && t > blink ? 1 : 0, dt, open ? 0.05 : 0.16);
      if (t > turnAt) { aim = 1 - aim; turnAt = t + (aim ? rnd(2.5, 4.5) : rnd(1.2, 2.2)); }
      if (aim && (f = el.parentNode.querySelector('.cut-fig'))) { // the animal, wherever it has walked to
        A = f.getBoundingClientRect(); B = el.getBoundingClientRect();
        x = Math.max(-1, Math.min(1, (A.left + A.width / 2 - B.left - B.width / 2) / B.width)); y = 1;
      }
      gx = ease(gx, x, dt, 0.07); gy = ease(gy, y, dt, 0.07);
      x = act === 'hold' ? (since - 0.3) / 0.6 : -1; // three bursts of rays as it wakes
      puff(k, lid, gx, gy, x > 0 && x < 3 ? x % 1 : 0);
    }
    // a man in layers, each a canvas the size of the cut: all but the head (and the shoe), the head, and what covers them
    function layer(draw) { var l = document.createElement('canvas'), g = l.getContext('2d'); l.width = W; l.height = H; draw(g); return l; }
    function trace(g, p) { g.beginPath(); p.forEach(function (a) { g.lineTo(a[0], a[1]); }); g.closePath(); }
    function lift(p, line) { return layer(function (g) { trace(g, p); if (line) { g.lineWidth = 5; g.strokeStyle = '#14090a'; g.stroke(); } g.clip(); g.drawImage(im, 0, 0); }); }
    // a head inside a collar: the collar is wiped clean and its rims drawn again, whole; the head gets its own jaw line
    // and a chin that goes on below the rim; the near side of the collar covers it
    function collar(J) {
      function rim(g, r, more, a, b) { g.ellipse(r[0], r[1], r[2] + more, r[3] + more, r[4], a || 0, b || 7); }
      function pen(g) { g.lineWidth = 2.7; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#14090a'; }
      function line(g, p) { g.beginPath(); p.forEach(function (a) { g.lineTo(a[0], a[1]); }); g.stroke(); }
      L.body = layer(function (g) {
        g.drawImage(im, 0, 0); g.clearRect(0, 0, W, M.air); pen(g);
        g.globalCompositeOperation = 'destination-out'; J.off.forEach(function (p) { trace(g, p); g.fill(); }); g.beginPath(); rim(g, J.rim, 2); g.fill();
        g.globalCompositeOperation = 'source-over'; g.fillStyle = M.cream;
        g.save(); g.beginPath(); rim(g, J.ring, 0); g.clip(); trace(g, J.off[0]); g.fill(); g.beginPath(); rim(g, J.rim, 2.6); g.fill(); g.restore();
        g.beginPath(); rim(g, J.rim, 0); g.stroke();
        g.save(); trace(g, J.off[0]); g.clip(); g.beginPath(); rim(g, J.ring, 0); g.stroke(); g.restore();
      });
      L.head = layer(function (g) {
        var a = J.left[J.left.length - 1], b = J.right[J.right.length - 1];
        g.beginPath(); g.moveTo(a[0], a[1] - 6); g.lineTo(a[0], a[1]); g.bezierCurveTo(a[0] + 8, a[1] + 16, b[0] - 8, b[1] + 16, b[0], b[1]); g.lineTo(b[0], b[1] - 6); g.fillStyle = '#fb9797'; g.fill();
        g.drawImage(L.head, 0, 0); pen(g); line(g, J.left); line(g, J.right);
      });
      L.front = layer(function (g) {
        var r = J.rim;
        g.save(); g.beginPath(); rim(g, r, 0.8, 0, Math.PI); g.lineTo(r[0] - r[2] - 14, r[1]); g.lineTo(r[0] - r[2] - 14, 140); g.lineTo(r[0] + r[2] + 13, 140); g.lineTo(r[0] + r[2] + 13, r[1]); g.closePath(); g.clip(); g.drawImage(im, 0, 0); g.restore();
        pen(g); g.beginPath(); rim(g, r, 0, 0, Math.PI); g.stroke();
      });
    }
    function apart() {
      L.body = layer(function (g) {
        g.drawImage(im, 0, 0); g.clearRect(0, 0, W, M.air); g.lineWidth = 6; g.lineJoin = 'round';
        [[M.head, M.under, M.cream], [M.shoe, M.shoe, '#14090a']].forEach(function (a) { // take it off, paint in what it hid
          if (!a[0] || !a[1]) return; // no "under": collar() does it
          g.globalCompositeOperation = 'destination-out'; trace(g, a[0]); g.fill(); trace(g, a[1]); g.stroke(); // the stroke takes the soft edge too
          g.globalCompositeOperation = 'destination-over'; g.fillStyle = g.strokeStyle = a[2]; trace(g, a[1]); g.fill(); g.stroke();
        });
      });
      L.head = lift(M.head);
      if (M.chin) L.head = layer(function (g) { // the line round the jaw, drawn again whole
        var p = M.chin, k;
        g.drawImage(L.head, 0, 0); g.lineWidth = M.pen; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#14090a'; g.beginPath(); g.moveTo(p[0][0], p[0][1]);
        for (k = 1; k < p.length - 1; k++) g.quadraticCurveTo(p[k][0], p[k][1], k === p.length - 2 ? p[k + 1][0] : (p[k][0] + p[k + 1][0]) / 2, k === p.length - 2 ? p[k + 1][1] : (p[k][1] + p[k + 1][1]) / 2);
        g.stroke();
      });
      if (M.jaw) collar(M.jaw);
      ['book', 'hem'].forEach(function (k) { if (M[k]) L[k] = lift(M[k]); });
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
          nod = (M.jaw ? 7 : 15) * k; tilt = tilt * (1 - k) + (M.jaw ? 0.11 : 0.09) * (p ? Math.exp(-6 * p) * Math.cos(9 * p) : k); // jaw: the collar must not reach his mouth or ear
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
      if (dt > 0.03) { last = now; dt = Math.min(dt, 0.1); t += dt; if (M) man(dt); else if (n === 'beast') beast(dt); else if (n === 'eye-cloud') cloud(dt); else if (n === 'orange-cat') purr(); else if (TAIL[n]) tail(); else sleep(); }
      raf = requestAnimationFrame(frame);
    }
    im.onload = function () {
      if (!el.parentNode) return; // dealt again before the picture came
      clear(); part(0, 0, W, H);
      if (calm.matches || !window.IntersectionObserver) { if (n === 'orange-cat') [0.2, 0.5, 0.8].forEach(heart); if (n === 'eye-cloud') puff(1, 1, el.parentNode.classList.contains('cut-left') ? -1 : 1, 1, 0.5); return; }
      if (n === 'eye-cloud') clear(); // it is still behind the hill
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
  // ---- stage() is what the painted scenes share: one canvas as big as the scene, drawn 30 times a second while it is near the
  // window; with reduced motion once, and again only when its size changes. draw(c, im, W, dt, still): 100 units high, W wide.
  function stage(el, src, cls, draw) {
    var cv = document.createElement('canvas'), c = cv.getContext('2d'), im = new Image(), raf = 0, last = 0;
    cv.className = cls; cv.setAttribute('aria-hidden', 'true');
    function paint(dt, still) {
      var w = el.clientWidth, h = el.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 1800 / w), u;
      if (!w || !h) return;
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      u = cv.height / 100; c.setTransform(u, 0, 0, u, 0, 0); draw(c, im, cv.width / u, dt, still);
    }
    function frame(now) {
      raf = 0;
      if (!cv.isConnected) return;
      var dt = (now - last) / 1000;
      if (dt > 0.03) { last = now; paint(Math.min(dt, 0.1)); }
      raf = requestAnimationFrame(frame);
    }
    im.onload = function () {
      if (!cv.isConnected) return;
      if (calm.matches || !window.IntersectionObserver) {
        paint(0, true);
        if (window.ResizeObserver) new ResizeObserver(function (e, o) { if (!cv.isConnected) o.disconnect(); else paint(0, true); }).observe(el);
        return;
      }
      paint(0);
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
  function key(a, k) { // the value at time a between [time, value] pairs, eased
    for (var i = 0; i < k.length && k[i][0] <= a; i++);
    if (!i) return k[0][1];
    if (i === k.length) return k[i - 1][1];
    var p = (a - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
    return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * p * p * (3 - 2 * p);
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
    var c, im, label = el.querySelector('span');
    var W = 300, k = 1, land = 100, wide = 198, rise = 0, t = rnd(0, 60), dip = [16, 121, 167][Math.floor(rnd(0, 3))], boat = rnd(0.2, 0.45);
    var next = t + rnd(1, 3), lids = [], fly = -1, comes = t + rnd(2, 5), high = 12;
    var x = 0.4, dir = 1, face = -1, gait = 0, step = 0, up = 0, walking = true, until = 0; // the dog; x is 0–1 of his way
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
    return stage(el, src, cls, function (ctx, pic, w, dt, still) {
      c = ctx; im = pic; W = w; t += dt; k = Math.min(1, 0.4 + W / 500); // a narrow scene: smaller pieces
      wide = W * (W < 200 ? 0.74 : 0.66); land = W - wide; rise = W < 200 ? 12 : 0; // narrow: a higher shore, so the tent stands clear of the caption
      if (still) { walking = false; until = next = 1e9; fly = 0.62; x = 0.5; }
      var bx, s = 0.13 * k;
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
    });
  }
  // ---- the tent's day (user, 2026-12-24: four pictures as new material for the paper theatre). A play in four acts that
  // slide in from the right like painted flats and go round: morning, the tent peeks while the man is not looking; close
  // up, it watches his feet; night, it keeps watch; and it drifts out to sea and falls asleep. Every act is drawn in the
  // pixels of its own picture. PART (from the kit's cutouts.py) is where a figure lies in camp.webp, BOX where it stood in
  // its picture. The eyes are drawn here, so they can look about and shut.
  function camp(el, src, cls) {
    var PART = { night: [0, 0, 927, 522], raft: [0, 526, 846, 456], man: [0, 986, 252, 389], tent: [256, 986, 610, 364], feet: [0, 1379, 445, 125], dog: [449, 1379, 121, 89], isle: [574, 1379, 150, 85], dhead: [728, 1379, 78, 81], boat: [810, 1379, 88, 77] };
    var BOX = { man: [396, 395, 340, 525], dog: [208, 684, 164, 120], dhead: [298, 722, 106, 110], tent: [660, 318, 872, 520], night: [152, 176, 1324, 746], raft: [148, 270, 1208, 652], feet: [100, 782, 556, 156], boat: [64, 320, 98, 86], isle: [28, 328, 188, 106] };
    var INK = '#14100e', CLOTH = '#d2c912', c, im, W = 300, t = rnd(0, 60), act = 0, since = 0, old = -1, x0 = 0, x1 = 0, S = 1;
    // an eye: its two corners, how high and low the lids go, iris, pupil, lashes, line; pane = the cloth it is painted on
    var EYES = {
      day: { l: [1064, 557], r: [1323, 551], top: 501, low: 597, iris: [36, 62], pupil: [11, 25], n: 9, lash: 27, line: 5 },
      day2: { l: [834, 579], r: [946, 567], top: 536, low: 602, iris: [20, 40], pupil: [7, 17], n: 7, lash: 19, line: 5, pane: [[934, 377], [768, 718], [992, 768]] },
      big: { l: [635, 393], r: [1318, 361], top: 234, low: 513, iris: [77, 128], pupil: [30, 63], n: 12, lash: 66, line: 10 },
      night: { l: [748, 506], r: [1135, 501], top: 417, low: 575, iris: [52, 86], pupil: [16, 34], n: 9, lash: 42, line: 7 },
      night2: { l: [441, 536], r: [595, 504], top: 463, low: 573, iris: [29, 56], pupil: [10, 26], n: 6, lash: 29, line: 6, pane: [[575, 250], [300, 814], [500, 820], [650, 766]] },
      raft: { l: [655, 543], r: [985, 530], top: 465, low: 605, iris: [52, 76], pupil: [18, 35], n: 8, lash: 36, line: 6 },
      raft2: { l: [377, 567], r: [552, 560], top: 517, low: 605, iris: [33, 50], pupil: [12, 24], n: 6, lash: 24, line: 6, pane: [[484, 342], [274, 773], [577, 824]] }
    };
    function trace(p) { c.beginPath(); p.forEach(function (a) { c.lineTo(a[0], a[1]); }); c.closePath(); }
    function shape(d, fill, line) { var p = new Path2D(d); c.fillStyle = fill; c.fill(p); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(p); } }
    function flat(y, h, fill, line) { c.fillStyle = fill; c.fillRect(x0 - 9, y, x1 - x0 + 18, h); if (line) { c.fillStyle = INK; c.fillRect(x0 - 9, y - line / 2, x1 - x0 + 18, line); } }
    function disc(x, y, rx, ry, fill, line) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } }
    // figure n where it stood in its picture, or only the piece x, y, w, h of it, moved and stretched to X, Y, w2, h2
    function fig(n, x, y, w, h, X, Y, w2, h2) {
      var p = PART[n], b = BOX[n], k = p[2] / b[2];
      if (x === undefined) c.drawImage(im, p[0], p[1], p[2], p[3], b[0], b[1], b[2], b[3]);
      else c.drawImage(im, p[0] + (x - b[0]) * k, p[1] + (y - b[1]) * k, w * k, h * k, X, Y, w2 || w, h2 || h);
    }
    // look: 0 left – 1 right; shut: 0–1; down: how far the pupil drops
    function eye(n, look, shut, down) {
      var e = EYES[n], l = e.l, r = e.r, mx = (l[0] + r[0]) / 2, my = (l[1] + r[1]) / 2, up = 2 * e.top - my, low = 2 * e.low - my, lid = up + (low - up) * shut, i, u, v, x, y, ix;
      function curve(q) { c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo(mx, q, r[0], r[1]); }
      c.save();
      if (e.pane) { trace(e.pane); c.clip(); }
      c.lineWidth = e.line; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK;
      if (shut < 0.98) {
        c.save(); curve(lid); c.quadraticCurveTo(mx, low, l[0], l[1]); c.clip();
        c.fillStyle = '#ffa3ae'; c.fillRect(l[0], e.top - 9, r[0] - l[0], e.low - e.top + 18);
        ix = l[0] + e.iris[0] * 1.5 + (r[0] - l[0] - e.iris[0] * 3) * look; y = my + (e.top + e.low - 2 * my) / 2;
        disc(ix, y, e.iris[0], e.iris[1], '#ff8407', e.line * 0.8);
        disc(ix + (look - 0.5) * e.iris[0] * 0.5, y + (down || 0) * e.iris[1] * 0.3, e.pupil[0], e.pupil[1], '#e81d14', e.line * 0.7);
        c.restore();
      }
      if (shut < 0.98 || !e.pane) { curve(up); c.stroke(); }
      curve(low); c.stroke(); curve(lid); c.stroke();
      for (i = 0; i < e.n; i++) {
        u = (i + 0.75) / (e.n + 0.5); v = 1 - u; x = v * v * l[0] + 2 * u * v * mx + u * u * r[0]; y = v * v * l[1] + 2 * u * v * lid + u * u * r[1];
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + (u - 0.5) * e.lash * 1.3, y - e.lash * (1 - 2 * shut)); c.stroke();
      }
      c.restore();
    }
    // the sleeping dog breathes and a foot twitches: the figure is drawn again over itself, a little taller
    function swell(n, p, y, by) { c.save(); c.translate(0, y); c.scale(1, 1 + by); c.translate(0, -y); trace(p); c.clip(); fig(n); c.restore(); }
    function breath() { return 0.5 - 0.5 * Math.cos(t * 1.5); }
    function twitch(a, at) { var p = a - at; return p > 0 && p < 1.4 ? 0.09 * Math.pow(Math.sin(p * Math.PI / 0.7), 2) : 0; }
    function dog(dx, gait, dip) { // dx: how far he still is from his place; his legs are pills, as in the picture
      var step = dx / 88 * Math.PI, bob = -3 * gait * Math.abs(Math.sin(step)), wag = gait ? 5 * Math.sin(t * 8) : 11 * Math.sin(t * 15), i;
      c.save(); c.translate(dx, 0); disc(297, 857, 107, 17, INK);
      [[267, 846, 0.5, '#2583b8'], [337, 848, 0, '#2583b8'], [239, 850, 0, '#2b90c8'], [307, 851, 0.5, '#2b90c8']].forEach(function (g) {
        var s = Math.sin(step + g[2] * 2 * Math.PI), lift = 5 * gait * Math.max(0, Math.cos(step + g[2] * 2 * Math.PI));
        [[25, INK], [16, g[3]]].forEach(function (b) { c.lineCap = 'round'; c.lineWidth = b[0]; c.strokeStyle = b[1]; c.beginPath(); c.moveTo(g[0], 782 + bob); c.lineTo(g[0] - 20 * s * gait, g[1] - lift); c.stroke(); });
      });
      c.translate(0, bob);
      for (i = 0; i < 28; i += 2) fig('dog', 208, 684 + i, 40, 3, 208 + wag * (28 - i) / 28, 684 + i); // the tail, row by row
      fig('dog', 208, 712, 40, 92, 208, 712); fig('dog', 248, 684, 124, 120, 248, 684);
      c.translate(340, 748); c.rotate(dip + 0.03 * Math.sin(t * 1.3) + 0.05 * gait * Math.sin(step * 2)); c.translate(-340, -748); fig('dhead');
      c.restore();
    }
    function man(sway) { // breathes: the rows across his shoulders stretch; only the head leans, row by row
      var up = 8 * breath(), y;
      fig('man', 396, 544, 340, 376, 396, 544); fig('man', 396, 498, 340, 47, 396, 498 - up, 340, 47 + up);
      for (y = 395; y < 498; y += 3) fig('man', 396, y, 340, 4, 396 + sway * Math.pow((498 - y) / 103, 1.3), y - up);
    }
    function sun(x, y) {
      for (var i = 0; i < 8; i++) {
        c.save(); c.translate(x, y); c.rotate(i * Math.PI / 4 + t * 0.12); c.beginPath(); c.moveTo(72, 0);
        c.bezierCurveTo(92, -18, 100, 18, 120, 0); c.bezierCurveTo(136, -14, 144, 8, 160, -2); c.lineWidth = 10; c.lineCap = 'round'; c.strokeStyle = '#b9d98c'; c.stroke(); c.restore();
      }
      disc(x, y, 54, 54, '#b9d98c');
    }
    // the picture's pixel px stands at x, its row py at y (in units); s = units per pixel
    function set(px, x, py, y, s) { S = s; c.translate(x, y); c.scale(s, s); c.translate(-px, -py); x0 = px - x / s; x1 = x0 + W / s; }
    var ACTS = [
      [15.5, function (a) { // morning
        var slim = W < 200, walk = Math.min(1, a / 5.2), q;
        set(1530, W - 4, 905, slim ? 82 : 91, Math.min(0.14, W * 0.95 / 1340));
        flat(-300, 1500, '#fb0207'); if (!slim) sun(x0 + (x1 - x0) * 0.17, 385);
        flat(425, 900, '#491985', 5);
        c.save(); c.translate(x0 + (x1 - x0) * (slim ? 0.03 : 0.27) - 28, 0); fig('isle'); c.restore();
        shape('M1000 360C1180 270 1270 190 1370 190S1560 260 1750 360V522H1000Z', '#125c35', 5);
        shape('M190 522C300 420 330 370 470 322S680 177 790 177S1000 280 1190 360V522Z', '#125c35', 5);
        shape('M1900 508L190 520C100 522 100 560 150 570C215 585 215 610 160 635C80 670 0 716 -120 745S-500 790 ' + (Math.min(x0, -500) - 60) + ' 798V935H1900Z', '#fd5a0c', 5);
        fig('tent');
        q = key(a, [[5.6, 1], [6.4, 0.55], [7, 0.6], [7.4, 0], [8.7, 0], [8.8, 1], [11, 1], [11.5, 0], [12.7, 0], [12.8, 1], [12.95, 0]]);
        eye('day', key(a, [[7.6, 0], [8.1, 0.5], [11.5, 0.5], [11.9, 0], [13.2, 0], [13.7, 0.8]]), q, 0.4);
        eye('day2', key(a, [[13.2, 0], [13.7, 0.8]]), key(a, [[11.2, 1], [11.7, 0], [12.7, 0], [12.8, 1], [12.95, 0]]), 0.3);
        man(key(a, [[8.2, 0], [8.7, 13], [10.4, 13], [11, 0], [13.6, 0], [14.2, -8]]));
        dog(Math.min(x0 - 420, -520) * (1 - walk), key( // in from the left edge
a, [[0, 1], [4.9, 1], [5.2, 0]]), key(a, [[5.6, 0], [6.1, 0.14], [7.6, 0.14], [8, 0], [11.4, 0], [11.8, -0.1]]) + (a > 6.1 && a < 7.6 ? 0.03 * Math.sin(t * 14) : 0));
      }],
      [9.5, function (a) { // close up: the feet under the cloth
        var slim = W < 200, tap = a > 2.6 && a < 6.4 ? 0.1 * Math.pow(Math.sin((a - 2.6) * Math.PI / 0.475), 2) : 0, d, x;
        set(slim ? 730 : 800, W * (slim ? 0.5 : 0.55), 928, slim ? 83 : 92, Math.min(0.115, W * 0.1 / 150));
        flat(780, 148, '#fcdcaa'); flat(928, 900, '#661ca0', 9);
        fig('feet', 100, 782, 277, 156, 100, 782); fig('feet', 377, 782, 279, 156, 377, 782 - 156 * tap, 279, 156 * (1 + tap));
        d = 'M' + (x0 - 20) + ' -400';
        for (x = x0 - 20; x < x1 + 40; x += 20) d += 'L' + x.toFixed(0) + ' ' + (806 - 25 * Math.exp(-Math.pow((x - 378) / 190, 2)) + 3 * Math.sin(x / 90 + t * 1.3)).toFixed(1);
        shape(d + 'V-400Z', '#d1d318', 9);
        eye('big', key(a, [[0.9, 1], [1.4, 0], [5, 0], [5.3, 0.5], [6.6, 0.5], [6.9, 0], [8, 0], [8.4, 1]]), key(a, [[2.2, 0], [2.3, 1], [2.45, 0], [4.9, 0], [5, 1], [5.2, 0], [7, 0], [7.4, 0.4], [7.9, 0.4], [8.2, 0]]), key(a, [[1.2, 0], [1.6, 0.8], [5, 0.8], [5.3, 0], [6.6, 0], [6.9, 0.8]]));
      }],
      [14.5, function (a) { // night
        var slim = W < 200, d, x, dogs = [[880, 835], [878, 820], [895, 805], [898, 770], [920, 745], [950, 737], [976, 740], [1000, 726], [1035, 718], [1080, 723], [1120, 750], [1143, 785], [1147, 820], [1140, 850], [1115, 860], [1030, 860], [960, 862], [910, 862], [885, 850]];
        set(816, W * (slim ? 0.5 : 0.6), 918, slim ? 86 : 97, Math.min(0.12, W * 0.96 / 1320));
        flat(-300, 1500, '#00585c'); disc(x0 + (x1 - x0) * (slim ? 0.15 : 0.13), key(a, [[0, 470], [9, slim ? 235 : 245]]), 77, 77, '#fde878');
        d = 'M' + (x0 - 20) + ' 392';
        for (x = x0 - 20; x < x1 + 40; x += 20) d += 'L' + x.toFixed(0) + ' ' + (330 - 17 * Math.sin(x / 41) - 9 * Math.sin(x / 73 + 1)).toFixed(1);
        shape(d + 'V392Z', '#165c3c', 5); flat(392, 900, '#521d8c', 5);
        shape('M' + (x1 + 60) + ' 420L1240 440L420 505C200 530 105 555 105 585S200 620 200 665S60 750 -40 790S-400 850 ' + (Math.min(x0, -400) - 60) + ' 860V958H' + (x1 + 60) + 'Z', '#fd5c0e', 5);
        fig('night'); swell('night', dogs, 862, 0.05 * breath());
        [[555, 833, 4], [660, 833, 9.6]].forEach(function (f) { var k = twitch(a, f[2]); if (k) { c.save(); c.translate(0, 878); c.scale(1, 1 + k); c.translate(0, -878); c.beginPath(); c.ellipse(f[0], f[1], 54, 48, 0, 0, 7); c.clip(); fig('night'); c.restore(); } });
        d = key(a, [[0, 0.55], [1.4, 0.55], [1.9, 0], [3.5, 0], [3.6, 1], [3.75, 0], [7.4, 0], [7.6, 1], [8, 1], [8.2, 0], [11.5, 0], [11.6, 1], [11.75, 0], [11.8, 0], [11.9, 1], [12.05, 0]]);
        x = key(a, [[2.4, 0], [4.2, 0], [4.8, 1], [6.4, 1], [6.8, 0.5], [8.6, 0.5], [9.1, 0], [10.6, 0], [11.1, 0.6]]);
        eye('night', x, d, 0); eye('night2', x, d, 0);
      }],
      [16.5, function (a) { // out to sea
        var s = Math.min(0.125, W * 0.92 / 1210), slim = W < 200, foot = slim ? 84 : 93, hz = foot - 525 * s, far = a / 16.5, k = s / 0.125, y = 0.9 * Math.sin(t * 1.2), q, x;
        var dogs = [[848, 790], [846, 750], [865, 715], [905, 695], [940, 692], [970, 698], [995, 695], [1025, 691], [1055, 700], [1075, 720], [1083, 760], [1094, 790], [1090, 810], [1065, 818], [1020, 816], [970, 815], [900, 817], [865, 808]];
        x0 = 0; x1 = W;
        c.fillStyle = '#fd3371'; c.fillRect(-1, -1, W + 2, 102);
        disc(W * 0.17, hz + 1 + 6 * far, 7.8, 7.8, '#c6e39b');
        c.save(); c.translate(W + (slim ? -4 : -14) + 22 * far, hz); c.scale(k * (1 - 0.3 * far), k * (1 - 0.3 * far)); // the shore stays behind
        shape('M-70 0C-55 -14 -48 -21 -39 -21S-22 -12 -8 0Z', '#175532', 0.7); shape('M-45 0C-26 -20 -19 -35 -6 -35S26 -12 60 0Z', '#175532', 0.7); c.restore();
        flat(hz, 99, '#4c1580', 0.65);
        c.save(); c.translate(W + (slim ? -4 : -14) + 22 * far, hz); c.scale(k * (1 - 0.3 * far), k * (1 - 0.3 * far));
        shape('M90 0.3L-40 0.3C-68 0.5 -62 4 -45 5.5S-32 8 -34 10.5S-10 17 90 34Z', '#fd7a15', 0.7); c.restore();
        c.save(); c.translate(W * (0.02 + 0.2 * far), hz + 0.4 + 0.25 * Math.sin(t * 1.4)); c.rotate(0.03 * Math.sin(t * 1.1)); c.scale(0.125, 0.125); c.translate(-112, -395); fig('boat'); c.restore();
        x = W * (slim ? 0.52 - 0.04 * far : 0.6 - 0.14 * far);
        c.translate(x, foot + y); c.rotate(0.017 * Math.sin(t * 0.9)); c.scale(s, s); c.translate(-750, -918);
        fig('raft'); swell('raft', dogs, 816, 0.05 * breath());
        q = key(a, [[2.6, 0], [2.7, 1], [2.85, 0], [5.4, 0], [5.5, 1], [5.7, 0], [9.4, 0], [9.5, 1], [9.7, 0], [11.4, 0], [12.4, 0.5], [12.9, 0.35], [14.2, 1]]);
        x = key(a, [[5.4, 1], [5.8, 0], [9.4, 0], [9.8, 1], [11.4, 1], [12.2, 0.6]]);
        eye('raft', x, q, 0); eye('raft2', x, q, 0);
      }]
    ];
    function play(i, a) { c.save(); ACTS[i][1](a); c.restore(); }
    return stage(el, src, cls, function (ctx, pic, w, dt, still) {
      var p, x;
      c = ctx; im = pic; W = w; t += dt; since += dt;
      if (still) { play(2, 6); return; }
      if (since >= ACTS[act][0]) { old = act; act = (act + 1) % ACTS.length; since = 0; }
      p = old < 0 ? 1 : Math.min(1, since / 1.1); p = 1 - Math.pow(1 - p, 3); x = W * (1 - p);
      if (p < 1) play(old, ACTS[old][0] + since); else old = -1;
      c.save(); c.beginPath(); c.rect(x, 0, W, 100); c.clip(); c.translate(x, 0); play(act, since);
      if (p < 1) { c.fillStyle = INK; c.fillRect(0, 0, 0.9, 100); } // the edge of the flat
      c.restore();
    });
  }

  // ---- the sail keeps watch (user, 2026-12-25: eight sheets for a hand-cranked picture scroll). The scenery is one long painted
  // paper that runs past behind figures that stay where they are: six strips from four pictures, every second one mirrored, so
  // each join meets its own mirror image. A man steers a land yacht with his eyes shut; the eye on his sail looks ahead,
  // follows the rocket and the moons, grows tired, shuts, and wakes in front of the mountain. 50 s, then round again.
  // Everything inside the opening is in the pixels of the user's film plan: the opening is 800 high, the paper 9600 long.
  // 12 positions a second, as cranked: 16 px of paper and 12 degrees of wheel each, so the wheels roll and don't slip.
  function sail(el, src, cls) {
    var PART = { hill: [0, 0, 546, 393], stage: [0, 397, 612, 344], sail: [616, 397, 359, 336], tree: [0, 745, 184, 206], open: [188, 745, 276, 177], shut: [468, 745, 276, 167], body: [748, 745, 176, 152], ship: [928, 745, 88, 139], half: [0, 955, 276, 133], head: [280, 955, 81, 119], iris: [365, 955, 114, 114], wheel: [483, 955, 112, 112], moon: [599, 955, 87, 87], sheep: [690, 955, 123, 78], hull: [0, 1092, 640, 71], hills: [0, 1167, 1088, 61], moon2: [0, 1232, 55, 55] };
    // where each part lay on its sheet: x, y, width, height
    var BOX = { hills: [0, 796, 2560, 144], tree: [1560, 440, 432, 484], ship: [1176, 598, 208, 326], hill: [640, 0, 1285, 924], moon: [1605, 156, 205, 205], moon2: [1643, 395, 130, 130],
      sail: [106, 25, 1151, 1077], wheel: [1532, 200, 372, 372], sheep: [1449, 689, 558, 356], hull: [56, 1154, 2050, 229], head: [501, 89, 508, 743], body: [139, 1130, 1098, 950],
      open: [76, 94, 920, 590], half: [1160, 226, 920, 444], shut: [77, 810, 920, 557], iris: [1431, 879, 380, 380] };
    var STRIPS = [['tree'], ['ship'], ['hill'], ['moon', 'moon2'], ['moon', 'moon2'], ['hill']], LONG = 9600, INK = '#14100e';
    var c, im, t = 47, last = ''; // 47: evening, and the tree is about to come in
    // part n: the point px, py of its sheet at x, y; s = film pixels per sheet pixel
    function put(n, px, py, x, y, s) { var p = PART[n], b = BOX[n]; c.drawImage(im, p[0], p[1], p[2], p[3], x + (b[0] - px) * s, y + (b[1] - py) * s, b[2] * s, b[3] * s); }
    function turn(x, y, deg) { c.translate(x, y); c.rotate(deg * Math.PI / 180); c.translate(-x, -y); }
    function wave(n) { return Math.sin(t * n * Math.PI / 25); } // n times in a round, so the round closes
    function between(a, b) { return t >= a && t < b; }
    function scroll(left, wide) { // the paper, from its pixel left on
      var i, k;
      c.fillStyle = '#005eeb'; c.fillRect(0, 0, wide, 600);
      c.fillStyle = '#014858'; [0, LONG].forEach(function (o) { c.fillRect(4000 + o - left, 0, 4800, 600); }); // night begins and ends behind the mountain
      c.fillStyle = '#8ff5ab'; c.fillRect(0, 578, wide, 222);
      for (i = Math.floor(left / 1600); i * 1600 < left + wide; i++) {
        k = i % 6; c.save(); c.translate(i * 1600 - left, 0);
        if (k % 2) { c.translate(1600, 0); c.scale(-1, 1); }
        c.save(); c.translate(-0.5, 0); c.scale(1601 / 1600, 1); put('hills', 0, 0, 0, 0, 0.625); c.restore(); // a hair wider, so no seam shows
        STRIPS[k].forEach(function (n) { put(n, 0, 0, 0, 0, 0.625); });
        c.restore();
      }
    }
    // look: -1 back – 1 ahead; up: -1 high – 1 low. The iris is laid on in multiply: it shows on the white, never on ink or lid.
    function eye(x, y, look, up) {
      var s = 0.37, half = between(2, 2.08) || between(2.24, 2.32) || between(26.5, 36), shut = between(2.08, 2.24) || between(36, 41);
      c.save(); c.translate(x, y); c.scale(s, s * (between(41, 41.6) ? 1.1 : 1));
      if (shut) put('shut', 537, 1052, 0, 0, 1);
      else {
        if (half) put('half', 1620, 462, 0, 0, 1); else put('open', 537, 478, 0, 0, 1);
        c.beginPath(); c.moveTo(-444, 0);
        if (half) [[-420, -2], [-380, -12], [-320, -7], [-220, 7], [-120, 17], [0, 23], [120, 20], [230, 8], [330, -9], [400, -13], [444, -6]].forEach(function (a) { c.lineTo(a[0], a[1]); });
        else c.quadraticCurveTo(0, -440, 444, 0);
        c.quadraticCurveTo(0, half ? 386 : 376, -444, 0); c.clip();
        c.globalCompositeOperation = 'multiply'; put('iris', 1621, 1069, look * 250, up * 75 - 16, 1);
      }
      c.restore();
    }
    // the wooden box: its corners stay as they are, its four sides are stretched to the opening x, y, w, h (in units)
    function box(W, x, y, w, h) {
      var p = PART.stage, k = 0.171, X = [0, 50.4, 562, 612], Y = [0, 44, 299.7, 344], U = [x - X[1] * k, x, x + w, x + w + 50 * k], V = [0, y, y + h, 100], i, j;
      c.fillStyle = '#5b2417'; c.fillRect(0, 0, U[0] + 0.3, 100); c.fillRect(U[3] - 0.3, 0, W - U[3] + 1, 100);
      for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) if (i !== 1 || j !== 1) c.drawImage(im, p[0] + X[i], p[1] + Y[j], X[i + 1] - X[i], Y[j + 1] - Y[j], U[i], V[j], U[i + 1] - U[i], V[j + 1] - V[j]);
      if (U[0] < 8) return;
      c.strokeStyle = INK; c.lineWidth = 0.28; c.lineCap = 'round'; // a wide scene has more wood: its grain
      [[0.1, 6, 44, 1.4], [0.2, 52, 91, -1.6], [0.36, 14, 72, 2], [0.5, 63, 95, 1], [0.58, 5, 38, -1.4], [0.74, 30, 84, 1.8], [0.9, 9, 50, -1]].forEach(function (g) {
        [U[0] * g[0], W - U[0] * (1 - g[0]) + 1].forEach(function (a, n) { var d = n ? 5 : 0; c.beginPath(); c.moveTo(a, g[1] + d); c.bezierCurveTo(a + g[3], g[1] + (g[2] - g[1]) * 0.3, a - g[3] * 0.6, g[1] + (g[2] - g[1]) * 0.7, a + g[3] * 0.4, g[2] - d); c.stroke(); });
      });
    }
    return stage(el, src, cls, function (ctx, pic, W, dt, still) {
      c = ctx; im = pic; t = still ? 20.75 : (t + dt) % 50;
      var real = t, step = Math.floor(t * 12 + 1e-6), id = [step, c.canvas.width, c.canvas.height].join();
      if (id === last) return; // between two positions nothing moves
      last = id; t = step / 12;
      var y = 7.5, h = 85, k = h / 800, w = Math.min(W - 17.2, h * 2.45), x = (W - w) / 2; // no wider, or both pairs of moons would show at once
      var wide = w / k, ex = wide * 0.58, L = ex - 630, look, up, sway = wave(11);
      if (between(4.5, 10.9)) look = (7.7 - t) / 3.2; // the rocket, from ahead to behind
      else if (between(19.75, 26.2)) look = (22.97 - t) / 3.23; // the moons
      else look = key(t, [[10.8, -1], [11.4, 1], [15.4, 1], [15.8, 0], [16.8, 0], [17.2, 1], [26.1, -1], [26.8, 1], [36, 1], [40, 0], [41.7, 0], [42.1, -1], [44.2, -1], [44.7, 1]]);
      if (t < 4.5) look = 1;
      up = key(t, [[4, 0], [4.7, 0.5], [10.7, 0.5], [11.4, 0], [19.2, 0], [19.9, -1], [26, -1], [26.8, 0.1], [41.7, 0], [42.1, 0.6], [44.2, 0.6], [44.7, 0]]);
      c.save(); c.beginPath(); c.rect(x - 0.2, y - 0.2, w + 0.4, h + 0.4); c.clip(); c.translate(x, y); c.scale(k, k);
      scroll((192 * t + 922 - ex + LONG) % LONG, wide + 4);
      c.fillStyle = '#1c6334'; c.fillRect(-4, 683, L + 116, 8); // the track of the back wheel
      c.fillStyle = INK; c.beginPath(); c.ellipse(L + 455, 692, 425, 8, 0, 0, 7); c.fill();
      c.save(); turn(L + 260, 530, 0.8 * wave(14)); // the man: his head, then the ring over his neck
      c.save(); turn(L + 257, 392, key(t, [[11, 0], [13, 2.5], [34, 2.5], [34.4, 6], [34.9, 2.5], [35.3, 6.5], [35.9, 3.5], [41.6, 3.5], [44, 0]]));
      put('head', 697, 820, L + 257, 399 + key(t, [[11, 0], [13, 4], [41.6, 4], [44, 0]]), 0.165); c.restore();
      put('body', 149, 2070, L + 170, 530, 0.165); c.restore();
      c.save(); turn(L + 90, 527, 0.9 * wave(9)); put('sheep', 1459, 1035, L + 9, 527, 0.3); c.restore();
      c.save(); turn(L + 865, 534, sway); put('sail', 1217, 1092, L + 865, 534, 0.458); eye(ex, 272, look, up); c.restore();
      put('hull', 66, 1164, L, 522, 0.458);
      [L + 112, L + 785].forEach(function (a) { c.save(); turn(a, 616, step * 12); put('wheel', 1718, 386, a, 616, 0.4347); c.restore(); });
      c.restore();
      box(W, x, y, w, h);
      t = real;
    });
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
    if (!n) n = [undefined, 'shore', 'camp', 'sail'][Math.floor(Math.random() * 4)]; // a quarter each: a dealt poster, the seaside, the tent's day, the sail
    var set = { shore: shore, camp: camp, sail: sail }[n];
    if (set) {
      el.style.setProperty('--sky', n === 'sail' ? '#5b2417' : '#fc0201'); el.classList.remove('cut-left');
      el.insertBefore(set(el, '/images/cuts/' + n + '.webp', 'cut cut-shore'), el.firstChild);
      return;
    }
    if (boom === undefined) boom = Math.random() < 0.5; // half the scenes have the mushroom cloud, in the place of the big eye and the flyer
    var fig = n || pick(ANIMALS), g = pick(GROUNDS.filter(function (g) {
      return [fig].concat(boom ? 'eye-cloud' : []).every(function (f) { return HUE[f] !== tone(g[0]) && HUE[f] !== tone(g[1]); });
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
    var b = boom ? null : img(pick(names('hang')), 'cut-eye', true), c = boom ? null : img(pick(names('fly').filter(ok)), 'cut-air', true);
    a.style[left ? 'left' : 'right'] = '6%'; if (b) b.style[other] = '6%'; if (c) c.style[other] = rnd(44, 48) + '%';
    [b, c, a].forEach(function (i) { if (i) el.appendChild(i); });
    if (boom) { // behind the hill, and as high as the hill is there
      c = alive('eye-cloud', '/images/cuts/eye-cloud.webp', CUTS['eye-cloud'][1], CUTS['eye-cloud'][2], 'cut cut-boom');
      c.style.bottom = (!g[2] ? 23 : left ? 28 : 34) + '%'; el.insertBefore(c, el.firstChild);
    }
  }

  // ---- the flyer: every 25–70 s one crosses the header, above the glass and behind the name and the reel
  var mast = document.querySelector('.mast'), sky = null, now = null;
  function fly(n) {
    if (!mast || calm.matches || mast.querySelector('.mast-show')) return; // none through the header picture (flower.js)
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
    if (!document.querySelector('.mast-show')) document.querySelectorAll('.cut-scene').forEach(function (el) { scene(el); }); // else show.js deals it
  }
  // for show.js: a scene in a place, which is the strip itself or the header (.mast-show); there it gets a strip of its own, .cut-top
  function has(el) { return el.querySelector('.cut'); }
  function wipe(el) { el.querySelectorAll('.cut-top, .cut, svg').forEach(function (x) { x.remove(); }); }
  function paint(el, n, boom) {
    if (el.classList.contains('cut-scene')) return scene(el, n, boom);
    var top = el.querySelector('.cut-top') || el.appendChild(document.createElement('div'));
    top.className = 'cut-scene cut-top'; scene(top, n, boom);
  }
  window.lcCuts = { deal: deal, has: has, wipe: wipe, paint: paint, fly: fly, drop: drop, place: place, sit: function (n) { order = [n]; place(); }, scene: function (n, boom) { document.querySelectorAll('.cut-scene').forEach(function (el) { scene(el, n, boom); }); } };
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

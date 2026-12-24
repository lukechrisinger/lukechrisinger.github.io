/* Cuts layer (2026-12-24, see /stylesheets/cuts.css): figures cut from the posters, dealt like the faces.
   Files: /images/cuts/<name>.webp. CUTS and GROUNDS are copied from the web-effect kit's
   kit/posters/cuts.json, which its cutouts.py writes along with the files.
   window.lcCuts: deal() again, fly(name) sends one across the header, place() re-measures the sitters,
   scene('beast'|'cat'|'green-cat'|'lime-cat') deals the scene with that animal. */
(function () {
  // name: [role, width, height]. sit = stands on a rule; scene = the same, but black, so only on a coloured
  // scene; fly = crosses the sky; hang = the big eyes
  var CUTS = { cat: ['sit', 560, 215], 'reader-table': ['sit', 360, 485], beast: ['scene', 560, 343], 'reader-rock': ['sit', 360, 391],
    squatter: ['sit', 400, 459], 'green-cat': ['sit', 200, 216], 'lime-cat': ['sit', 200, 293], listener: ['sit', 360, 548],
    plane: ['fly', 300, 168], 'orange-plane': ['fly', 300, 176], saucer: ['fly', 260, 112],
    'striped-eye': ['hang', 640, 338], 'speaker-eye': ['hang', 560, 568], 'pink-eye': ['hang', 480, 219] };
  // sky, hill, road (null = a flat floor), sampled from each poster
  var GROUNDS = [['#fa650e', '#91c35e', '#ec352c'], ['#4a207f', '#91c35e', '#ec352c'], ['#fcd911', '#e62222', '#f66615'],
    ['#67861f', '#2d6bbe', '#fcb917'], ['#942ac9', '#9792a9', null]];
  var HUE = { cat: 'blue', plane: 'blue', beast: 'black', 'orange-plane': 'orange', 'green-cat': 'green', 'lime-cat': 'green' };
  var TALL = { cat: 58, 'green-cat': 62, 'lime-cat': 74 }; // px on a rule; the people are 96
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
      if (!s) { s = img(fits[0], 'cut-sitter'); head.appendChild(s); }
      else if (s.getAttribute('data-cut') !== fits[0]) set(s, fits[0]);
      s.style.height = fits[1] + 'px';
      s.style.right = (H.right - right) + 'px';
      s.style.bottom = (H.bottom - foot) + 'px';
    });
  }

  // ---- the animals in the scene move (user, 2026-12-24). alive() draws a cut on a canvas, moving parts of the
  // artwork itself; numbers are pixels of the cut. The beast walks back and forth, grazes and blinks: his legs are
  // slanted from the hip line, so they never come loose, and the stride sets his speed, so his feet don't slide.
  // The standing cats swing their tails row by row; the sleeping one breathes column by column and flicks an ear.
  // Runs only near the window, at most 30 frames a second; with reduced motion it is the plain picture.
  var TAIL = { 'green-cat': [145, 97], 'lime-cat': [100, 107] }; // the tail is right of x, above y
  function alive(n, src, W, H, cls) {
    var PAD = 40, el = document.createElement('div'), cv = document.createElement('canvas'), c = cv.getContext('2d'), im = new Image();
    var raf = 0, last = 0, t = rnd(0, 9), next = t + rnd(2, 4), blink = -1;
    var tx = 0, dir = -1, face = 1, gait = 0, step = 0, graze = 0, walking = true, until = 0;
    el.className = cls; el.setAttribute('data-cut', n); el.setAttribute('aria-hidden', 'true');
    el.style.aspectRatio = W + ' / ' + H;
    cv.width = W + 2 * PAD; cv.height = H + PAD;
    cv.style.cssText = 'position:absolute;max-width:none;left:' + -100 * PAD / W + '%;top:' + -100 * PAD / H + '%;width:' + 100 * cv.width / W + '%;height:' + 100 * cv.height / H + '%';
    el.appendChild(cv);
    function part(x, y, w, h, dx, dy) { c.drawImage(im, x, y, w, h, x + (dx || 0), y + (dy || 0), w, h); }
    function clear() { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.translate(PAD, PAD); }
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
      var x = TAIL[n][0], y = TAIL[n][1], i, k, a = 9 + 11 * Math.pow(Math.max(0, Math.sin(t * 0.45)), 4); // now and then a wider swing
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
    function frame(now) {
      raf = 0;
      if (!el.isConnected) return;
      var dt = (now - last) / 1000;
      if (dt > 0.03) { last = now; dt = Math.min(dt, 0.1); t += dt; if (n === 'beast') beast(dt); else if (TAIL[n]) tail(); else sleep(); }
      raf = requestAnimationFrame(frame);
    }
    im.onload = function () {
      clear(); part(0, 0, W, H);
      if (calm.matches || !window.IntersectionObserver) return;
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
  var ANIMALS = ['beast', 'beast', 'cat', 'green-cat', 'lime-cat']; // the scene always has one; he comes twice as often

  // ---- the scene: a dealt poster's flat sky, hill and road, with an eye, a flyer and an animal that moves. The link's own text
  // stays as its caption.
  function tone(hex) { // a rough hue name, only to keep a figure off its own colour
    var v = parseInt(hex.slice(1), 16), r = v >> 16, g = v >> 8 & 255, b = v & 255;
    return b > r && b > g ? (r > 100 ? 'purple' : 'blue') : g > r ? 'green' : g > 180 ? 'yellow' : g > 80 ? 'orange' : 'red';
  }
  function scene(el, n) {
    if (!el.offsetWidth) return; // the poster page hides it
    var fig = n || pick(ANIMALS), g = pick(GROUNDS.filter(function (g) { return HUE[fig] !== tone(g[0]) && HUE[fig] !== tone(g[1]); }));
    var sky = tone(g[0]), hill = tone(g[1]), left = Math.random() < 0.5, other = left ? 'right' : 'left';
    var ok = function (n) { return HUE[n] !== sky && HUE[n] !== hill; };
    el.querySelectorAll('.cut, svg').forEach(function (x) { x.remove(); });
    el.style.setProperty('--sky', g[0]);
    el.classList.toggle('cut-left', left);
    var ink = 'stroke="#111" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
    el.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + (g[2] ? 'M-5 74 C15 60 32 58 50 63 S84 72 105 58 V105 H-5Z' : 'M-5 74 H105 V105 H-5Z') + '" fill="' + g[1] + '" ' + ink + '/>' +
      (g[2] ? '<path d="M50.5 63.2 C56 68 43 70 45 76 S62 84 50 105 H33 C46 88 33 82 38 74 S51 68 48.8 62.9Z" fill="' + g[2] + '" ' + ink + '/>' : '') + '</svg>');
    var a = alive(fig, '/images/cuts/' + fig + '.webp', CUTS[fig][1], CUTS[fig][2], 'cut cut-fig' + (CUTS[fig][1] > CUTS[fig][2] ? ' cut-wide' : ''));
    var b = img(pick(names('hang')), 'cut-eye', true), c = img(pick(names('fly').filter(ok)), 'cut-air', true);
    a.style[left ? 'left' : 'right'] = '6%'; b.style[other] = '6%'; c.style[other] = rnd(44, 48) + '%';
    [b, c, a].forEach(function (i) { el.appendChild(i); });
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
    n = n || pick(['plane', 'orange-plane', 'saucer']);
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

  function deal() {
    order = shuffle(names('sit'));
    place();
    document.querySelectorAll('.cut-scene').forEach(function (el) { scene(el); });
  }
  window.lcCuts = { deal: deal, fly: fly, place: place, scene: function (n) { document.querySelectorAll('.cut-scene').forEach(function (el) { scene(el, n); }); } };
  deal();
  document.querySelectorAll('.shuffle').forEach(function (b) { b.addEventListener('click', deal); });
  // the dealt faces change the heading's and the box's widths: measure again whenever they do
  addEventListener('resize', place);
  if (document.fonts) document.fonts.ready.then(place);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(place);
    document.querySelectorAll('.cat-head, .cat-head h2, .cat-head .filter').forEach(function (el) { ro.observe(el); });
  }
})();

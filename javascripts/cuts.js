/* Cuts layer (2026-12-24, see /stylesheets/cuts.css): figures cut from the posters, dealt like the faces.
   Files: /images/cuts/<name>.webp. CUTS and GROUNDS are copied from the web-effect kit's
   kit/posters/cuts.json, which its cutouts.py writes along with the files.
   window.lcCuts: deal() again, fly(name) sends one across the header, place() re-measures the sitters. */
(function () {
  // name: [role, width, height]. sit = stands on a rule; scene = the same, but black, so only on a coloured
  // scene; fly = crosses the sky; hang = the big eyes
  var CUTS = { cat: ['sit', 560, 215], 'reader-table': ['sit', 360, 485], beast: ['scene', 560, 343], 'reader-rock': ['sit', 360, 391],
    squatter: ['sit', 400, 459], 'green-cat': ['sit', 200, 216], 'lime-cat': ['sit', 200, 293], listener: ['sit', 360, 548],
    plane: ['fly', 300, 168], 'orange-plane': ['fly', 300, 176], saucer: ['fly', 260, 112], parachutist: ['fly', 200, 329],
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

  // ---- the scene: a dealt poster's flat sky, hill and road, with an eye, a flyer and a figure. The link's own text
  // stays as its caption.
  function tone(hex) { // a rough hue name, only to keep a figure off its own colour
    var v = parseInt(hex.slice(1), 16), r = v >> 16, g = v >> 8 & 255, b = v & 255;
    return b > r && b > g ? (r > 100 ? 'purple' : 'blue') : g > r ? 'green' : g > 180 ? 'yellow' : g > 80 ? 'orange' : 'red';
  }
  function scene(el) {
    if (!el.offsetWidth) return; // the poster page hides it
    var g = pick(GROUNDS), sky = tone(g[0]), hill = tone(g[1]), left = Math.random() < 0.5, other = left ? 'right' : 'left';
    var ok = function (n) { return HUE[n] !== sky && HUE[n] !== hill; };
    var fig = pick(names('sit', 'scene').filter(ok));
    el.querySelectorAll('.cut, svg').forEach(function (x) { x.remove(); });
    el.style.setProperty('--sky', g[0]);
    el.classList.toggle('cut-left', left);
    var ink = 'stroke="#111" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
    el.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + (g[2] ? 'M-5 74 C15 60 32 58 50 63 S84 72 105 58 V105 H-5Z' : 'M-5 74 H105 V105 H-5Z') + '" fill="' + g[1] + '" ' + ink + '/>' +
      (g[2] ? '<path d="M50.5 63.2 C56 68 43 70 45 76 S62 84 50 105 H33 C46 88 33 82 38 74 S51 68 48.8 62.9Z" fill="' + g[2] + '" ' + ink + '/>' : '') + '</svg>');
    var a = img(fig, 'cut-fig' + (CUTS[fig][1] > CUTS[fig][2] ? ' cut-wide' : ''), true);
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
    document.querySelectorAll('.cut-scene').forEach(scene);
  }
  window.lcCuts = { deal: deal, fly: fly, place: place };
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

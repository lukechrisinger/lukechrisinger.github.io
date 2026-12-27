/* Font deal for lukechrisinger.com.
   Each page's <head> runs window.lcDeal() before first paint. The name (--hero) is one of the sixteen
   handwritten faces (since 2026-12-26; Sixtyfour Convergence before that, and still on /cyberg/).
   The look is a pseudo-broken display: Sixtyfour Convergence always takes --pixel, Workbench
   always takes --display and --label; the other one hundred and five faces are shuffled and three are dealt
   into --data, --ui and --title; one hundred and one sit out. Each deal also rolls bleed/scanlines (--bled/--scan). Each deal also rolls Sixtyfour's
   XELA/YELA divergence (--xela/--yela, ±25–100). This file wires the Shuffle button and the footer credit,
   and fits the wordmark to the full width of its column (as large as it can go), and runs the random
   decay: visible text breaks down letter by letter and rebuilds, slowly, every 5–17 s, and deals the
   broken device under it: dead pixels and stuck lines, with a rare screen tear or signal dropout. */
(function () {
  var ROLES = [
    ['hero', 'name'], ['display', 'headings'], ['data', 'numbers'], ['ui', 'interface'],
    ['label', 'labels'], ['title', 'titles'], ['pixel', 'readouts']
  ];

  function face(name) {
    var s = document.createElement('span');
    s.textContent = name;
    s.style.fontFamily = '"' + name + '", ui-monospace, monospace';
    return s;
  }

  // The faces sitting out are about a hundred font files (4 MB). Their names stand in a system face until the footer
  // is within 600px of the window; only then does each take its own face, so the header film loads first.
  var near = !window.IntersectionObserver;
  function sitting(name) {
    var s = face(name);
    s.className = 'sits-out';
    if (!near) s.style.fontFamily = 'ui-monospace, monospace';
    return s;
  }
  function watch() {
    var foot = document.querySelector('.typeset-credit');
    if (near || !foot) return;
    var io = new IntersectionObserver(function (seen) {
      if (!seen.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      near = true;
      document.querySelectorAll('.typeset-credit .sits-out').forEach(function (s) {
        s.style.fontFamily = face(s.textContent).style.fontFamily;
      });
    }, { rootMargin: '0px 0px 600px 0px' });
    io.observe(foot);
  }

  function credit() {
    var hand = window.lcHand;
    if (!hand) return;
    document.querySelectorAll('.typeset-credit').forEach(function (el) {
      el.textContent = 'This deal: ';
      ROLES.forEach(function (r, i) {
        if (i) el.appendChild(document.createTextNode(' · '));
        el.appendChild(document.createTextNode(r[1] + ' '));
        el.appendChild(face(hand[r[0]]));
        if (!i && hand.split) el.appendChild(document.createTextNode(' split ' + hand.split + 'px'));
        if (r[0] === 'pixel' && hand.diverge) {
          el.appendChild(document.createTextNode(' diverged ' + hand.diverge.map(function (n) {
            return (n < 0 ? '−' : '+') + Math.abs(n);
          }).join(', ')));
        }
        if (r[0] === 'display' && hand.crt) {
          el.appendChild(document.createTextNode(' bleed ' + hand.crt[0] + ', scan ' + hand.crt[1]));
        }
      });
      var dv = window.lcDevice;
      if (dv) el.appendChild(document.createTextNode(' · device ' + dv.dead + ' dead pixels, ' + dv.lines + ' stuck lines'));
      var tilt = document.documentElement.getAttribute('data-tilt');
      if (tilt) el.appendChild(document.createTextNode(' · tilt ' + tilt));
      el.appendChild(document.createTextNode(' — sitting out: '));
      hand.out.forEach(function (name, i) {
        if (i) el.appendChild(document.createTextNode(', '));
        el.appendChild(sitting(name));
      });
    });
  }

  // Wordmark at maximum: measure the set line at 100px, then scale it to the column width.
  // Measured on a hidden copy, whole and at rest, since the name itself may be in mid-decay (letters in other faces), and
  // again after fonts load, resizes and shuffles. By hand (data-hand) the g may hang below the line: room is made for it.
  function fit() {
    document.querySelectorAll('.wordmark').forEach(function (h) {
      var p = h.cloneNode(false), avail = h.clientWidth, w, size, s, c, m;
      p.textContent = h.textContent;
      p.classList.remove('dk-on');
      p.setAttribute('aria-hidden', 'true');
      p.style.cssText = 'position:absolute;visibility:hidden;width:max-content;padding:0;font-size:100px;transition:none;animation:none';
      h.parentNode.appendChild(p);
      w = p.getBoundingClientRect().width;
      if (w > 0 && avail > 0) {
        size = Math.floor(100 * avail / w * 0.985 * 10) / 10;
        h.style.fontSize = size + 'px';
        if (document.documentElement.hasAttribute('data-hand')) {
          s = getComputedStyle(p);
          c = document.createElement('canvas').getContext('2d');
          c.font = s.fontWeight + ' 100px ' + s.fontFamily;
          m = c.measureText(p.textContent);
          // how far the ink reaches below the line box, in hundredths of the size, plus a little air
          m = m.actualBoundingBoxDescent + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent - parseFloat(s.lineHeight)) / 2;
          h.style.paddingBottom = Math.max(0, Math.ceil(m * size / 100 + 8)) + 'px';
        }
      }
      p.remove();
    });
  }
  var queued = 0;
  function refit() { if (!queued) queued = requestAnimationFrame(function () { queued = 0; fit(); }); }
  // A Shuffle deals the name another face, which may still have to be fetched: fit now, and again once it is in.
  function refitLoaded() {
    var n = window.lcHand && window.lcHand.hero;
    refit();
    if (n && document.fonts) document.fonts.load('700 100px "' + n + '"', 'Luke Chrisinger').then(fit, refit);
  }

  // Random decay (quarter speed, SLOW): every 5–17 s a piece of visible text breaks down letter by letter (a dealt
  // face, then block noise, then a gap) and builds itself back. Noise is drawn by ::after from
  // data-n over the hidden letter, so textContent (Filter, copy, screen readers) never changes and
  // each letter keeps its width. Off under prefers-reduced-motion and while the tab is hidden.
  var DK_SEL = '.wordmark, .cat-head h2, .nav a, .nav .label, .mast .meta, .releases td.rel a, ' +
    '.releases td.proj, .releases td.no, .lost-link, .projects a, .back, .lost-page h1, .lost-page td';
  // Teleweb tilt: teletext mosaic blocks only (CSS colours them in the seven teletext colours).
  var NOISE = document.documentElement.getAttribute('data-tilt') === 'teleweb' ? '▖▗▘▝▙▚▛▜▞▟▀▄▌▐█' : '░▒▓▚▞▖▗▘▝▙▛▜▟:·.';
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var live = 0, SLOW = 4; // tempo: every letter step and the gap between decays, ×4 (quarter speed)
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function faces() {
    var h = window.lcHand || {};
    return [h.hero, h.display, h.data, h.ui, h.title].filter(Boolean);
  }
  function seen(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && !el.closest('[hidden]') && !el.closest('.dk-on');
  }
  function victim() {
    var all = Array.prototype.filter.call(document.querySelectorAll(DK_SEL), function (el) {
      var n = el.textContent.trim().length;
      return n > 0 && n <= 80 && seen(el);
    });
    var w = all.filter(function (el) { return el.classList.contains('wordmark'); });
    return w.length && Math.random() < 0.25 ? w[0] : pick(all);
  }
  function wrap(el) {
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        return /\S/.test(n.data) && !n.parentNode.closest('button, script, style') ? 1 : 3;
      }
    }), nodes = [], cells = [], n;
    while ((n = tw.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      var box = document.createElement('span');
      box.className = 'dk';
      Array.from(t.data).forEach(function (ch) {
        if (/\s/.test(ch)) { box.appendChild(document.createTextNode(ch)); return; }
        var c = document.createElement('span');
        c.className = 'dk-c';
        c.textContent = ch;
        box.appendChild(c);
        cells.push(c);
      });
      t.parentNode.replaceChild(box, t);
    });
    return cells;
  }
  function unwrap(el) {
    el.querySelectorAll('.dk').forEach(function (box) {
      box.parentNode.replaceChild(document.createTextNode(box.textContent), box);
    });
    el.normalize();
    el.classList.remove('dk-on');
  }
  function set(c, s) {
    c.className = 'dk-c' + (s.k === 'f' ? '' : ' dk-' + s.k);
    c.style.fontFamily = s.k === 'f' ? '"' + s.f + '", ui-monospace, monospace' : '';
    if (s.k === 'n') c.setAttribute('data-n', s.g); else c.removeAttribute('data-n');
    if (s.k === 'x') c.removeAttribute('style');
  }
  function decay() {
    var el = victim();
    if (!el) return;
    el.classList.add('dk-on');
    var cells = wrap(el), fs = faces(), steps = [], end = 0, share = rnd(0.35, 1);
    cells.forEach(function (c) {
      if (Math.random() > share) return;
      var t = rnd(0, 900) * SLOW, j;
      function at(k, dur) {
        var s = { c: c, t: t, k: k };
        if (k === 'f') s.f = pick(fs);
        if (k === 'n') s.g = pick(NOISE);
        steps.push(s); t += dur * SLOW;
      }
      if (fs.length) at('f', rnd(80, 260));
      for (j = Math.floor(rnd(2, 6)); j > 0; j--) at('n', rnd(50, 120));
      if (Math.random() < 0.6) at('o', rnd(150, 1400));
      for (j = Math.floor(rnd(1, 4)); j > 0; j--) at('n', rnd(50, 120));
      if (fs.length && Math.random() < 0.5) at('f', rnd(60, 200));
      at('x', 0);
      end = Math.max(end, t);
    });
    steps.sort(function (a, b) { return a.t - b.t; });
    live++;
    var t0 = performance.now(), i = 0;
    (function tick(now) {
      var dt = now - t0;
      while (i < steps.length && steps[i].t <= dt) set(steps[i].c, steps[i++]);
      if (i < steps.length) requestAnimationFrame(tick);
      else { unwrap(el); live--; }
    })(t0);
  }
  function loop() {
    if (!calm.matches && !document.hidden && live < 2) decay();
    setTimeout(loop, rnd(1200, 4200) * SLOW);
  }
  setTimeout(loop, rnd(1500, 3000));

  // Broken device: the screen itself is failing, under the type. Dealt once per load and then held
  // still, like hardware: 2–6 dead or stuck pixels, usually a stuck column line or two, sometimes a
  // stuck row, all fixed to the glass (the viewport), not the page. Now and then a screen tear (one or
  // two bands of the page slip sideways for a moment: an SVG filter on .wrapper, its region kept to the
  // viewport) or a signal dropout (a thin band blanks to paper scanlines). No flashing: the faults never
  // move, the events are brief, small and paper-toned, and they stop for reduced motion and hidden tabs.
  // Cyber tilt (<html data-tilt="cyber">): scanlines + vignette + roll band (.cy, drawn by CSS) and
  // neon fringes on tears. '#rrggbb' → [r, g, b] in 0–1 for feColorMatrix.
  // Teleweb tilt (<html data-tilt="teleweb">, 70s teletext × 90s early web): the same .cy overlay and
  // fringed tears (in teletext red/cyan), plus a teletext page header inside a 90s title bar (.tw-bar,
  // its clock ticking once a second: a text change, not a flash) and a 90s hit counter in the footer.
  var TILT = document.documentElement.getAttribute('data-tilt');
  var CY = TILT === 'cyber' || TILT === 'teleweb', TW = TILT === 'teleweb';
  function rgb(hex) {
    var m = /#([0-9a-f]{6})/i.exec(hex || '') || [0, 'ffffff'];
    return [0, 2, 4].map(function (i) { return (parseInt(m[1].substr(i, 2), 16) / 255).toFixed(3); });
  }
  if (CY && !document.querySelector('.cy')) {
    var cy = document.createElement('div');
    cy.className = 'cy';
    cy.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cy);
  }
  if (TW && !document.querySelector('.tw-bar')) {
    var bar = document.createElement('div'), D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      page = 100 + Math.floor(Math.random() * 800);
    bar.className = 'tw-bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span class="tw-p">P' + page + '</span><span class="tw-s">LCC ' + page +
      '</span><span class="tw-d"></span><span class="tw-t"></span><span class="tw-x">_ □ ×</span>';
    document.body.insertBefore(bar, document.body.firstChild);
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    (function tick() {
      var n = new Date();
      bar.querySelector('.tw-d').textContent = D[n.getDay()] + ' ' + two(n.getDate()) + ' ' + M[n.getMonth()];
      bar.querySelector('.tw-t').textContent = two(n.getHours()) + ':' + two(n.getMinutes()) + '/' + two(n.getSeconds());
      setTimeout(tick, 1000 - n.getMilliseconds());
    })();
    document.querySelectorAll('footer.foot').forEach(function (f) {
      if (f.querySelector('.tw-hits')) return;
      var s = document.createElement('span');
      s.className = 'tw-hits';
      s.innerHTML = 'You are visitor <b>' + String(1000 + Math.floor(Math.random() * 98000)).padStart(6, '0') + '</b>';
      f.appendChild(s);
    });
  }

  var device = (function () {
    var NS = 'http://www.w3.org/2000/svg', HUES = ['#ff2a2a', '#1fe04a', '#2a6bff', '#ff2aff', '#22e5ff'];
    var box = document.createElement('div'), d = { dead: Math.floor(rnd(2, 7)), lines: 0 };
    box.className = 'bd';
    box.setAttribute('aria-hidden', 'true');
    function add(cls, css) {
      var e = document.createElement('i');
      e.className = cls;
      Object.keys(css).forEach(function (k) { e.style[k] = css[k]; });
      box.appendChild(e);
      return e;
    }
    for (var i = 0; i < d.dead; i++) {
      var px = Math.random() < 0.7 ? '1px' : '2px';
      add('bd-px', {
        left: rnd(2, 98).toFixed(2) + '%', top: rnd(2, 98).toFixed(2) + '%', width: px, height: px,
        background: Math.random() < 0.45 ? '#000' : pick(HUES.concat('#fff'))
      });
    }
    var cols = Math.random() < 0.8 ? Math.floor(rnd(1, 3)) : 0;
    for (i = 0; i < cols; i++) {
      add('bd-col', {
        left: rnd(3, 97).toFixed(2) + '%', top: Math.random() < 0.5 ? '0' : rnd(10, 70).toFixed(1) + '%',
        background: pick(HUES), opacity: rnd(0.25, 0.55).toFixed(2)
      });
    }
    if (Math.random() < 0.4) {
      add('bd-row', { top: rnd(8, 92).toFixed(2) + '%', background: pick(HUES), opacity: rnd(0.2, 0.45).toFixed(2) });
      cols++;
    }
    d.lines = cols;
    var drop = add('bd-drop', {});

    var svg = document.createElementNS(NS, 'svg'), filt = document.createElementNS(NS, 'filter');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    filt.id = 'bd-tear';
    filt.setAttribute('filterUnits', 'userSpaceOnUse');
    filt.setAttribute('primitiveUnits', 'userSpaceOnUse');
    filt.setAttribute('color-interpolation-filters', 'sRGB');
    svg.appendChild(filt);
    box.appendChild(svg);
    document.body.appendChild(box);

    function el(tag, attrs) {
      var e = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      filt.appendChild(e);
      return e;
    }
    var tearing = 0;
    function untear() {
      var w = document.querySelector('.wrapper');
      if (w) w.style.filter = '';
      tearing = 0;
      removeEventListener('scroll', untear);
    }
    d.tear = function () {
      var w = document.querySelector('.wrapper');
      if (!w || tearing) return;
      var r = w.getBoundingClientRect(), x0 = -r.left, y0 = -r.top, merge = [], n = Math.random() < 0.6 ? 1 : 2;
      var paper = getComputedStyle(document.body).backgroundColor, cs = getComputedStyle(document.documentElement);
      var neon = CY ? [cs.getPropertyValue('--neon-a'), cs.getPropertyValue('--neon-b')].map(rgb) : null;
      while (filt.firstChild) filt.removeChild(filt.firstChild);
      // the region is the viewport in the wrapper's coordinates, so only what is on screen is filtered
      [['x', x0], ['y', y0], ['width', innerWidth], ['height', innerHeight]].forEach(function (a) {
        filt.setAttribute(a[0], a[1].toFixed(1));
      });
      for (var k = 0; k < n; k++) {
        var h = rnd(14, 90), top = y0 + rnd(0, innerHeight - h), dx = rnd(4, 18) * (Math.random() < 0.5 ? -1 : 1);
        var band = { x: x0.toFixed(1), y: top.toFixed(1), width: innerWidth, height: h.toFixed(1) };
        el('feFlood', Object.assign({ 'flood-color': paper, result: 'g' + k }, band));
        el('feOffset', Object.assign({ in: 'SourceGraphic', dx: dx.toFixed(1), dy: 0, result: 'b' + k }, band));
        merge.push('g' + k);
        if (neon) {
          // cyber tilt: the slipped band again as flat magenta (right) and cyan (left), under the band
          var sp = rnd(2, 5);
          neon.forEach(function (c, j) {
            el('feColorMatrix', Object.assign({ in: 'b' + k, type: 'matrix', result: 'n' + k + j,
              values: '0 0 0 0 ' + c[0] + ' 0 0 0 0 ' + c[1] + ' 0 0 0 0 ' + c[2] + ' 0 0 0 0.75 0' }, band));
            el('feOffset', Object.assign({ in: 'n' + k + j, dx: (j ? -sp : sp).toFixed(1), dy: 0, result: 'o' + k + j }, band));
            merge.push('o' + k + j);
          });
        }
        merge.push('b' + k);
      }
      var m = el('feMerge', {});
      ['SourceGraphic'].concat(merge).forEach(function (s) {
        var mn = document.createElementNS(NS, 'feMergeNode');
        mn.setAttribute('in', s);
        m.appendChild(mn);
      });
      w.style.filter = 'url(#bd-tear)';
      tearing = setTimeout(untear, rnd(120, 380));
      addEventListener('scroll', untear, { passive: true });
    };
    d.drop = function () {
      drop.style.top = rnd(0, innerHeight - 40).toFixed(0) + 'px';
      drop.style.height = rnd(4, 36).toFixed(0) + 'px';
      drop.classList.add('on');
      setTimeout(function () { drop.classList.remove('on'); }, rnd(90, 320));
    };
    function every(fn, a, b) {
      setTimeout(function go() {
        if (!calm.matches && !document.hidden) fn();
        setTimeout(go, rnd(a, b));
      }, rnd(a, b));
    }
    every(d.tear, 14000, 40000);
    every(d.drop, 10000, 32000);
    return (window.lcDevice = d);
  })();

  // The tab icon is dealt too: the red ear or one of three drawings from the posters, never the same
  // one twice running. The favicon.ico link goes too, since a browser that prefers it would never change.
  function icon() {
    var last, pool, next = document.createElement('link');
    try { last = localStorage.getItem('lcIcon'); } catch (e) {}
    pool = ['/favicon.svg', '/icons/eye.svg', '/icons/stripe.svg', '/icons/cat.svg'].filter(function (u) {
      return u !== last;
    });
    last = pool[Math.floor(Math.random() * pool.length)];
    next.rel = 'icon';
    next.type = 'image/svg+xml';
    next.href = last;
    document.querySelectorAll('link[rel="icon"]').forEach(function (l) { l.remove(); });
    document.head.appendChild(next);
    try { localStorage.setItem('lcIcon', last); } catch (e) {}
  }

  icon();
  credit();
  watch();
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  window.addEventListener('resize', refit);
  document.querySelectorAll('.shuffle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (window.lcDeal) window.lcDeal();
      icon();
      credit();
      refitLoaded();
    });
  });
})();

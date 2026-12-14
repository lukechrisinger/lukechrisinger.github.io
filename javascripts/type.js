/* Font deal for lukechrisinger.com.
   Each page's <head> runs window.lcDeal() before first paint. The name (--hero) is always
   The look is a pseudo-broken display: Sixtyfour Convergence always takes --hero and --pixel, Workbench
   always takes --display and --label; the other ninety-four faces are shuffled and three are dealt
   into --data, --ui and --title; ninety-one sit out. Each deal also rolls bleed/scanlines (--bled/--scan). Each deal also rolls Sixtyfour's
   XELA/YELA divergence (--xela/--yela, ±25–100). This file wires the Shuffle button and the footer credit,
   and fits the wordmark to the full width of its column (as large as it can go), and runs the random
   decay: visible text breaks down letter by letter and rebuilds, slowly, every 5–17 s. */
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

  function credit() {
    var hand = window.lcHand;
    if (!hand) return;
    document.querySelectorAll('.typeset-credit').forEach(function (el) {
      el.textContent = 'This deal: ';
      ROLES.forEach(function (r, i) {
        if (i) el.appendChild(document.createTextNode(' · '));
        el.appendChild(document.createTextNode(r[1] + ' '));
        el.appendChild(face(hand[r[0]]));
        if (!i && hand.diverge) {
          el.appendChild(document.createTextNode(' diverged ' + hand.diverge.map(function (n) {
            return (n < 0 ? '−' : '+') + Math.abs(n);
          }).join(', ')));
        }
        if (r[0] === 'display' && hand.crt) {
          el.appendChild(document.createTextNode(' bleed ' + hand.crt[0] + ', scan ' + hand.crt[1]));
        }
      });
      el.appendChild(document.createTextNode(' — sitting out: '));
      hand.out.forEach(function (name, i) {
        if (i) el.appendChild(document.createTextNode(', '));
        el.appendChild(face(name));
      });
    });
  }

  // Wordmark at maximum: measure the set line at 100px, then scale it to the column width.
  // Measured at rest (hover only narrows it), and again after fonts load, resizes and shuffles.
  function fit() {
    document.querySelectorAll('.wordmark').forEach(function (h) {
      h.style.fontSize = '100px';
      var r = document.createRange();
      r.selectNodeContents(h);
      var w = r.getBoundingClientRect().width, avail = h.clientWidth;
      if (w > 0 && avail > 0) h.style.fontSize = (Math.floor(100 * avail / w * 0.985 * 10) / 10) + 'px';
    });
  }
  var queued = 0;
  function refit() { if (!queued) queued = requestAnimationFrame(function () { queued = 0; fit(); }); }

  // Random decay (quarter speed, SLOW): every 5–17 s a piece of visible text breaks down letter by letter (a dealt
  // face, then block noise, then a gap) and builds itself back. Noise is drawn by ::after from
  // data-n over the hidden letter, so textContent (Filter, copy, screen readers) never changes and
  // each letter keeps its width. Off under prefers-reduced-motion and while the tab is hidden.
  var DK_SEL = '.wordmark, .cat-head h2, .nav a, .nav .label, .mast .meta, .releases td.rel a, ' +
    '.releases td.proj, .releases td.no, .lost-link, .projects a, .back, .lost-page h1, .lost-page td';
  var NOISE = '░▒▓▚▞▖▗▘▝▙▛▜▟:·.';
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

  credit();
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  window.addEventListener('resize', refit);
  document.querySelectorAll('.shuffle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (window.lcDeal) window.lcDeal();
      credit();
      refit();
    });
  });
})();

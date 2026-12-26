/* Datamosh layer of the main site (was cyber F at /cyberf/, then a layer of /cyberg/; moved here 2026-12-16 when the alternates were cleared) — cyber F, datamosh (see cyberf.css). Every ~5 s: draw the stills showing in the header
   glass into a small canvas, pixel-sort runs of columns (by brightness, downward) and shift a few
   macroblocks, then crossfade it in. Every 8–20 s one visible row smears. Paused in hidden tabs; off
   for reduced motion. The stills are same-origin, so getImageData is allowed. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // since 2026-12-25 the header is a picture (.mast-show, flower.js): no mosh on it, but on the home page
  // (data-mosh) the page layer below takes its colours
  var show = document.querySelector('.mast-show[data-mosh]'), glass = show || document.querySelector('.mast-glass');
  if (glass) {
    var wrap = document.createElement('div'), cv = [document.createElement('canvas'), document.createElement('canvas')], cur = 0;
    wrap.className = 'cf-mosh'; wrap.setAttribute('aria-hidden', 'true');
    cv.forEach(function (c) { wrap.appendChild(c); });
    if (!show) glass.appendChild(wrap);
    var W = 192;
    function lum(d, i) { return d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114; }
    function frame() {
      var g = glass.getBoundingClientRect();
      if (show || !g.width || !g.height) return;
      var H = Math.max(24, Math.round(W * g.height / g.width)), sx = W / g.width, sy = H / g.height;
      var c = cv[1 - cur], x = c.getContext('2d', { willReadFrequently: true });
      c.width = W; c.height = H; x.clearRect(0, 0, W, H);
      glass.querySelectorAll('.still').forEach(function (s) {
        var r = s.getBoundingClientRect();
        if (r.right < g.left || r.left > g.right) return;
        var best = null, bo = -1;
        s.querySelectorAll('img').forEach(function (im) { var o = +getComputedStyle(im).opacity; if (o > bo && im.complete && im.naturalWidth) { bo = o; best = im; } });
        if (best) try { x.drawImage(best, (r.left - g.left) * sx, (r.top - g.top) * sy, r.width * sx, r.height * sy); } catch (e) {}
      });
      var img; try { img = x.getImageData(0, 0, W, H); } catch (e) { return; }
      var d = img.data, col, y, i, n, run, px;
      // pixel sort: about a third of the columns, one run each, sorted by brightness
      for (col = 0; col < W; col++) {
        if (Math.random() > 0.34) continue;
        var y0 = Math.floor(Math.random() * H * 0.6), len = Math.floor(H * (0.15 + Math.random() * 0.5)), y1 = Math.min(H, y0 + len);
        run = [];
        for (y = y0; y < y1; y++) { i = (y * W + col) * 4; run.push([d[i], d[i + 1], d[i + 2], d[i + 3]]); }
        run.sort(function (a, b) { return (b[0] * 0.299 + b[1] * 0.587 + b[2] * 0.114) - (a[0] * 0.299 + a[1] * 0.587 + a[2] * 0.114); });
        for (y = y0, n = 0; y < y1; y++, n++) { i = (y * W + col) * 4; px = run[n]; d[i] = px[0]; d[i + 1] = px[1]; d[i + 2] = px[2]; d[i + 3] = px[3]; }
      }
      x.putImageData(img, 0, 0);
      // macroblocks: copy 8px blocks from a nearby offset, as if the motion vectors broke
      for (n = 0; n < 10; n++) {
        var bx = Math.floor(Math.random() * (W / 8)) * 8, by = Math.floor(Math.random() * (H / 8)) * 8;
        x.drawImage(c, bx + (Math.random() < 0.5 ? -8 : 8) * Math.ceil(Math.random() * 2), by, 8, 8, bx, by, 8, 8);
      }
      cv[cur].classList.remove('on'); cur = 1 - cur; cv[cur].classList.add('on');
    }
    // the page layer (2026-12-16): the same mosh carried down the whole document behind the content,
    // tiled from the header's dealt stills, dimming toward the bottom (mask in cyberf.css). The canvas
    // stays small (192 px wide, height in proportion), so the sort is cheap even on a long page.
    var pg = document.createElement('div'), pv = [document.createElement('canvas'), document.createElement('canvas')], pcur = 0;
    pg.className = 'cf-page'; pg.setAttribute('aria-hidden', 'true');
    pv.forEach(function (c) { pg.appendChild(c); });
    document.body.appendChild(pg);
    function sizePage() {
      var g = glass.getBoundingClientRect(), top = g.bottom + scrollY;
      pg.style.height = Math.max(document.body.offsetHeight, innerHeight) + 'px';
      pg.style.setProperty('--cf-in', Math.round(show ? top : top - g.height * 0.5) + 'px');
      pg.style.setProperty('--cf-full', Math.round(top + g.height * 0.4) + 'px');
    }
    function pageFrame() {
      sizePage();
      var vw = document.documentElement.clientWidth, ph = pg.offsetHeight;
      if (!vw || !ph) return;
      var tiles = [], seen = {};
      glass.querySelectorAll('.still').forEach(function (s) {
        var first = s.querySelector('img'); if (!first || seen[first.src]) return; seen[first.src] = 1;
        var best = null, bo = -1;
        s.querySelectorAll('img').forEach(function (im) { var o = +getComputedStyle(im).opacity; if (o > bo && im.complete && im.naturalWidth) { bo = o; best = im; } });
        if (best) tiles.push({ im: best, w: s.offsetWidth, h: s.offsetHeight });
      });
      var pic = show && !show.lcDark && show.querySelector('canvas');
      if (pic) tiles.push({ im: pic, w: show.offsetWidth, h: show.offsetHeight });
      if (!tiles.length) return;
      var sc = W / vw, sy = Math.min(sc, 4096 / ph), H = Math.max(24, Math.round(ph * sy)), c = pv[1 - pcur], x = c.getContext('2d', { willReadFrequently: true });
      c.width = W; c.height = H; x.clearRect(0, 0, W, H);
      // height capped at 4096 rows: on long, narrow pages the tiles stretch a little taller
      var th = tiles[0].h * sy, rows = Math.ceil(H / th), t = Math.floor(Math.random() * tiles.length), r, px0, k;
      for (r = 0; r < rows; r++) {
        for (px0 = -Math.random() * tiles[0].w * sc; px0 < W; px0 += tw) {
          var tl = tiles[t++ % tiles.length], tw = tl.w * sc;
          try { x.drawImage(tl.im, px0, r * th, tw, th); } catch (e) {}
        }
      }
      var img; try { img = x.getImageData(0, 0, W, H); } catch (e) { return; }
      // sort keys pack brightness above the 32-bit pixel, so a plain numeric Float64Array sort does it
      var d = img.data, u = new Uint32Array(d.buffer), key = new Float64Array(H), col, y, i, n, m, q;
      for (col = 0; col < W; col++) for (k = 0; k < rows; k++) {
        if (Math.random() > 0.34) continue;
        var y0 = Math.floor((k + Math.random() * 0.6) * th), y1 = Math.min(H, y0 + Math.floor(th * (0.15 + Math.random() * 0.5)));
        for (y = y0, m = 0; y < y1; y++, m++) { i = y * W + col; q = i * 4; key[m] = ((d[q] * 77 + d[q + 1] * 150 + d[q + 2] * 29) >> 8) * 4294967296 + u[i]; }
        var ks = key.subarray(0, m).sort();
        for (y = y0, n = m - 1; y < y1; y++, n--) u[y * W + col] = ks[n] % 4294967296;
      }
      // macroblocks shifted in the array (drawImage of a canvas onto itself copies the whole bitmap each time)
      for (n = 0; n < 10 * rows; n++) {
        var bx = Math.floor(Math.random() * (W / 8)) * 8, by = Math.floor(Math.random() * (H / 8)) * 8,
            sx0 = Math.max(0, Math.min(W - 8, bx + (Math.random() < 0.5 ? -8 : 8) * Math.ceil(Math.random() * 2)));
        for (y = by; y < Math.min(H, by + 8); y++) u.copyWithin(y * W + bx, y * W + sx0, y * W + sx0 + 8);
      }
      x.putImageData(img, 0, 0);
      pv[pcur].classList.remove('on'); pcur = 1 - pcur; pv[pcur].classList.add('on');
    }
    var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(sizePage, 200); });
    if (window.ResizeObserver) new ResizeObserver(function () { sizePage(); }).observe(document.body);
    function loop() { if (!document.hidden) { frame(); setTimeout(pageFrame, 60); } setTimeout(loop, 4500 + Math.random() * 1500); }
    setTimeout(loop, 1200);
    window.cfMosh = function () { frame(); pageFrame(); };
  }
  function smear() {
    if (!document.hidden) {
      var rows = [].filter.call(document.querySelectorAll('.releases tbody tr'), function (r) {
        var b = r.getBoundingClientRect(); return b.height && b.top > 0 && b.bottom < innerHeight;
      });
      if (rows.length) {
        var r = rows[Math.floor(Math.random() * rows.length)];
        r.classList.add('cf-smear');
        setTimeout(function () { r.classList.remove('cf-smear'); }, 320);
      }
    }
    setTimeout(smear, 8000 + Math.random() * 12000);
  }
  setTimeout(smear, 6000);
})();

/* Reel rot (2026-12-17, user: "further degrade the reels"): each dealt clip is redrawn ~10 fps into a
   canvas laid over its tile, at a dealt 1/3–1/4 resolution with hard pixels, posterised colour and the
   red/blue channels pulled 1–2 low-res pixels apart. Every 3–9 s a tile bleeds like a lost keyframe:
   for 0.5–1.4 s only scattered 8px blocks take the new picture and the rest hold. Every 2.5–8 s a clip
   stutters (freeze), skips (4–6x burst) or slice-slips. No brightness flashes: the grade is fixed per
   tile and held blocks are the previous frame. The video stays underneath; a canvas only draws once its
   clip has a frame. Clips are never seeked (the VP9 WebMs report seekable [0,0]). Off for reduced
   motion (posters then) and paused in hidden tabs. window.cfRot(i, 'bleed'|'stutter'|'skip'|'slice'). */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var reel = document.querySelector('.mast-reel');
  if (!reel) return;
  var R = function (a, b) { return a + Math.random() * (b - a); };
  var tiles = [].map.call(reel.querySelectorAll('video'), function (v) {
    var c = document.createElement('canvas');
    c.className = 'cf-rot'; c.setAttribute('aria-hidden', 'true');
    reel.appendChild(c);
    var div = Math.random() < 0.5 ? 3 : 4, w = Math.round(216 / div), h = Math.round(392 / div);
    c.width = w; c.height = h;
    var t = { v: v, c: c, x: c.getContext('2d', { willReadFrequently: true }), w: w, h: h,
      split: Math.random() < 0.5 ? 1 : 2, lv: Math.round(R(5, 9)), bleed: 0, prev: null };
    v.addEventListener('playing', function () { v.playbackRate = 8; setTimeout(function () { v.playbackRate = 1; }, R(0, 2200)); }, { once: true });
    return t;
  });
  if (!tiles.length) return;
  function place() {
    var rb = reel.getBoundingClientRect();
    tiles.forEach(function (t) {
      var b = t.v.getBoundingClientRect(), s = t.c.style;
      if (!b.width) { s.display = 'none'; return; }
      s.display = ''; s.left = (b.left - rb.left + t.v.clientLeft) + 'px'; s.top = (b.top - rb.top + t.v.clientTop) + 'px';
      s.width = t.v.clientWidth + 'px'; s.height = t.v.clientHeight + 'px';
    });
  }
  place();
  addEventListener('resize', place);
  if (window.ResizeObserver) { var ro = new ResizeObserver(place); ro.observe(reel); tiles.forEach(function (t) { ro.observe(t.v); }); }
  tiles.forEach(function (t) { t.v.addEventListener('loadeddata', place, { once: true }); });
  function draw(t) {
    if (t.v.readyState < 2) return;
    var x = t.x, w = t.w, h = t.h, i, k, q = 255 / (t.lv - 1);
    x.drawImage(t.v, 0, 0, w, h);
    var img = x.getImageData(0, 0, w, h), d = img.data, src = new Uint8ClampedArray(d), s = t.split * 4;
    for (i = 0; i < d.length; i += 4) {
      var col = (i / 4) % w;
      d[i] = Math.round((col >= t.split ? src[i - s] : src[i]) / q) * q;              // red pulled right
      d[i + 1] = Math.round(src[i + 1] / q) * q;
      d[i + 2] = Math.round((col < w - t.split ? src[i + 2 + s] : src[i + 2]) / q) * q; // blue pulled left
    }
    if (t.bleed > Date.now() && t.prev) {        // lost keyframe: most 8px blocks hold the last picture
      for (var by = 0; by < h; by += 8) for (var bx = 0; bx < w; bx += 8) {
        if (Math.random() < 0.3) continue;
        for (k = by; k < Math.min(h, by + 8); k++) {
          var o = (k * w + bx) * 4; d.set(t.prev.subarray(o, o + Math.min(8, w - bx) * 4), o);
        }
      }
    }
    x.putImageData(img, 0, 0);
    t.prev = new Uint8ClampedArray(d);
  }
  setInterval(function () { if (!document.hidden) tiles.forEach(draw); }, 100);
  function hit(t, kind) {
    t = t || tiles[Math.floor(Math.random() * tiles.length)];
    kind = kind || ['bleed', 'bleed', 'stutter', 'skip', 'slice'][Math.floor(Math.random() * 5)];
    if (kind === 'bleed') t.bleed = Date.now() + R(500, 1400);
    else if (kind === 'stutter') { t.v.pause(); setTimeout(function () { var p = t.v.play(); if (p) p.catch(function () {}); }, R(120, 600)); }
    else if (kind === 'skip') { t.v.playbackRate = R(4, 6); setTimeout(function () { t.v.playbackRate = 1; }, R(80, 140)); }
    else { t.c.classList.remove('cf-rs'); void t.c.offsetWidth; t.c.classList.add('cf-rs'); setTimeout(function () { t.c.classList.remove('cf-rs'); }, 340); }
    return kind;
  }
  window.cfRot = function (i, kind) { return hit(i == null ? null : tiles[i], kind); };
  (function go() {
    if (!document.hidden) { hit(); if (Math.random() < 0.3) setTimeout(hit, R(80, 260)); }
    setTimeout(go, R(2500, 8000));
  })();
})();

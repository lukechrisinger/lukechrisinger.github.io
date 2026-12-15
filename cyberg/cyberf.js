/* cyberf layer of /cyberg/ (was the /cyberf/ page, archived 2026-12-15) — cyber F, datamosh (see cyberf.css). Every ~5 s: draw the stills showing in the header
   glass into a small canvas, pixel-sort runs of columns (by brightness, downward) and shift a few
   macroblocks, then crossfade it in. Every 8–20 s one visible row smears. Paused in hidden tabs; off
   for reduced motion. The stills are same-origin, so getImageData is allowed. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var glass = document.querySelector('.mast-glass');
  if (glass) {
    var wrap = document.createElement('div'), cv = [document.createElement('canvas'), document.createElement('canvas')], cur = 0;
    wrap.className = 'cf-mosh'; wrap.setAttribute('aria-hidden', 'true');
    cv.forEach(function (c) { wrap.appendChild(c); });
    glass.appendChild(wrap);
    var W = 192;
    function lum(d, i) { return d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114; }
    function frame() {
      var g = glass.getBoundingClientRect();
      if (!g.width || !g.height) return;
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
    function loop() { if (!document.hidden) frame(); setTimeout(loop, 4500 + Math.random() * 1500); }
    setTimeout(loop, 1200);
    window.cfMosh = frame;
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

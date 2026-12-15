/* /cyberd/ — cyber D (see cyberd.css). Builds the HUD frame inside the header and ticks the telemetry
   line once a second from the live deal (window.lcHand), so a Shuffle shows up on the next tick. */
(function () {
  var mast = document.querySelector('.mast');
  if (!mast || mast.querySelector('.cd-hud')) return;
  var hud = document.createElement('div'), tel = document.createElement('div');
  hud.className = 'cd-hud'; hud.setAttribute('aria-hidden', 'true');
  tel.className = 'cd-tel';
  hud.appendChild(tel); mast.appendChild(hud);
  function size() {
    // run up into the glass above the name, but only as far as the page's top padding allows
    var room = mast.getBoundingClientRect().top + scrollY;
    hud.style.top = -Math.max(0, Math.min(46, room - 4)) + 'px';
    hud.style.setProperty('--cd-h', hud.clientHeight + 'px');
  }
  size(); addEventListener('resize', size);
  var t0 = Date.now(), count = document.querySelector('[data-count="solo-table"]');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function sign(n) { return (n > 0 ? '+' : '−') + Math.abs(n); }
  function tick() {
    var h = window.lcHand || {}, s = Math.floor((Date.now() - t0) / 1000), d = h.diverge || [0, 0], c = h.crt || [0, 0];
    tel.innerHTML = '<b>●</b> LC/HUD<i>·</i>T+' + pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60) +
      '<i>·</i>split ' + (h.split || 0) + 'px<i>·</i>div ' + sign(d[0]) + ' ' + sign(d[1]) +
      '<i>·</i>crt ' + c[0] + '/' + c[1] + '<i>·</i>' + (count ? count.textContent : '') + ' rel';
  }
  tick(); setInterval(tick, 1000);
})();

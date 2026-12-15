/* cybere layer of /cyberg/ (was the /cybere/ page, archived 2026-12-15) — cyber E, wet neon (see cybere.css). Adds the rain layer to the header glass and the name's
   reflection under it. The reflection copies the name's text and its fitted size/axes whenever type.js
   refits it (style changes, resizes, Shuffle), so it always lines up. The ripple is an SVG turbulence
   whose base frequency drifts over 9 s; reduced motion drops the animate element. */
(function () {
  var glass = document.querySelector('.mast-glass');
  if (glass && !glass.querySelector('.ce-rain')) {
    var rain = document.createElement('div');
    rain.className = 'ce-rain';
    glass.appendChild(rain);
  }
  var name = document.querySelector('.wordmark');
  if (!name) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  svg.innerHTML = '<filter id="ce-ripple" x="-5%" y="-20%" width="110%" height="140%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.006 0.11" numOctaves="2" seed="7">' +
    (still ? '' : '<animate attributeName="baseFrequency" dur="9s" repeatCount="indefinite" values="0.006 0.11;0.008 0.14;0.006 0.11"/>') +
    '</feTurbulence><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.appendChild(svg);

  var box = document.createElement('div'), span = document.createElement('span');
  box.className = 'ce-reflect'; box.setAttribute('aria-hidden', 'true');
  box.appendChild(span);
  name.parentNode.insertBefore(box, name.nextSibling);
  function sync() {
    var cs = getComputedStyle(name);
    span.textContent = name.textContent;
    ['fontSize', 'fontWeight', 'fontStretch', 'letterSpacing', 'fontVariationSettings', 'fontPalette'].forEach(function (k) {
      box.style[k] = cs[k];
    });
  }
  sync();
  new MutationObserver(sync).observe(name, { attributes: true, attributeFilter: ['style'] });
  addEventListener('resize', sync);
  name.addEventListener('transitionend', sync); // hover narrows the name: follow it once it settles
  document.fonts && document.fonts.ready.then(sync);
})();

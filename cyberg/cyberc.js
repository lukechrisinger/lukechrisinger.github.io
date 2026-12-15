/* cyberc layer of /cyberg/ (was the /cyberc/ page, archived 2026-12-15) — harder cyber (see cyberc.css). Adds the grid floor to the header glass and, every
   6–18 s, a ~260 ms slice glitch on the name. Glitches skip reduced motion and hidden tabs. */
(function () {
  var glass = document.querySelector('.mast-glass');
  if (glass && !glass.querySelector('.cc-grid')) {
    var g = document.createElement('div');
    g.className = 'cc-grid';
    glass.appendChild(g);
  }
  var name = document.querySelector('.wordmark');
  if (!name) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  function next() { setTimeout(glitch, 6000 + Math.random() * 12000); }
  function run() {
    name.classList.remove('cc-glitch');
    void name.offsetWidth; // restart the animation
    name.classList.add('cc-glitch');
    setTimeout(function () { name.classList.remove('cc-glitch'); }, 300);
  }
  function glitch() {
    if (!still.matches && !document.hidden) run();
    next();
  }
  window.ccGlitch = run; // force one (console)
  next();
})();

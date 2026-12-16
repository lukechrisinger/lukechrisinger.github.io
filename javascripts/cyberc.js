/* Cyber C on the main site (see cyberc.css): every 6–18 s a ~260 ms slice glitch on the name.
   Skips reduced motion and hidden tabs. window.ccGlitch() forces one. */
(function () {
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
  window.ccGlitch = run;
  next();
})();

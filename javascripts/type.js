/* Font deal for lukechrisinger.com.
   Each page's <head> runs window.lcDeal() before first paint. The name (--hero) is always
   The look is a pseudo-broken display: Sixtyfour Convergence always takes --hero and --pixel, Workbench
   always takes --display and --label; the other eighty-six faces are shuffled and three are dealt
   into --data, --ui and --title; eighty-three sit out. Each deal also rolls bleed/scanlines (--bled/--scan). Each deal also rolls Sixtyfour's
   XELA/YELA divergence (--xela/--yela, ±25–100). This file wires the Shuffle button and the footer credit. */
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

  credit();
  document.querySelectorAll('.shuffle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (window.lcDeal) window.lcDeal();
      credit();
    });
  });
})();

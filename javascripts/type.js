/* Font deal for lukechrisinger.com.
   Each page's <head> runs window.lcDeal() before first paint: it shuffles the eleven faces and
   deals seven of them into the seven role variables (--hero, --display, --data, --ui, --label,
   --title, --pixel); four faces sit out. This file wires the Shuffle button and the footer credit. */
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

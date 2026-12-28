/* Which pictures play in the header and in the strip above the footer (2026-12-26). Since 2026-12-27 (user: "random swap") both
   draw on the same two stocks: the thirteen paper theater films (flower.js to fright.js) and the strip's scenes (cuts.js: seaside,
   tent, sail, a poster's hill with an animal). Each load and each Shuffle deals one film and one scene, and a coin decides which
   of them is on top, so the page always has one of each. Loaded after them all. Only the dealt pictures are fetched, and
   the old picture stays up until the new film is ready.
   With data-theater the picture is the whole page's background, which only the flower can be, and nothing is swapped.
   lcShow('plane') puts that film in the header, lcShow('plane', true) in the strip; lcCuts.scene('cat', true) puts that scene
   in the strip (true: with the mushroom cloud), lcCuts.scene('cat', true, true) in the header. */
(function () {
  var head = document.querySelector('.mast-show'), all = window.lcShows, cuts = window.lcCuts;
  if (!head || !all) return;
  var strip = document.querySelector('a.cut-scene'), theater = head.hasAttribute('data-theater') || !cuts;
  var names = theater ? ['flower'] : Object.keys(all), busy = {}, now, want, place;
  function rest() { if (!now) return; all[now].off(); if (!theater) { all[now].box.parentNode.removeAttribute('data-show'); all[now].box.remove(); } now = null; }
  function show() {
    if (now === want && (theater || all[now].box.parentNode === place)) return;
    rest();
    place.setAttribute('data-show', want); // the colour under it (flower.css)
    if (!theater) { cuts.wipe(place); place.appendChild(all[want].box); strip && place === strip && strip.classList.remove('cut-left'); }
    now = want; all[now].on();
  }
  // film `name` goes into the header (up) or the strip, scene n into the other one
  function lay(name, up, n, boom) {
    var low = !theater && strip && strip.offsetWidth ? strip : null, other; // the poster page hides the strip
    place = theater || up ? head : low; other = theater ? null : up ? low : head; want = place && name;
    if (other) {
      if (now && all[now].box.parentNode === other) rest();
      other.removeAttribute('data-show'); cuts.paint(other, n, boom);
    }
    if (!want) return;
    if (!now && !cuts.has(place)) place.setAttribute('data-show', name); // the colour under the first picture
    if (busy[name]) return;
    busy[name] = true;
    all[name].ready(function () { busy[name] = false; if (want === name) show(); }); // unless dealt again meanwhile
  }
  function any(name) { return names.indexOf(name) >= 0 ? name : names[Math.floor(Math.random() * names.length)]; }
  function deal() { lay(any(), Math.random() < 0.5); }
  // for the page's colours (cyberf.js): the header as a picture, or nothing while a film is dark
  head.lcShot = function () {
    var film = now && (theater || all[now].box.parentNode === head) && all[now].box, set = head.querySelector('.cut-shore'), sc = head.querySelector('.cut-scene'), cv, c, r, k, hill;
    if (film) return film.lcDark ? null : film.querySelector('canvas');
    if (set || !sc) return set;
    r = sc.getBoundingClientRect(); k = 384 / r.width; cv = document.createElement('canvas'); cv.width = 384; cv.height = Math.round(r.height * k); c = cv.getContext('2d');
    hill = sc.querySelector('svg path');
    c.fillStyle = sc.style.getPropertyValue('--sky'); c.fillRect(0, 0, 384, cv.height);
    if (hill) { c.fillStyle = hill.getAttribute('fill'); c.fillRect(0, cv.height * 0.65, 384, cv.height); }
    sc.querySelectorAll('.cut canvas, img.cut').forEach(function (i) { var b = i.getBoundingClientRect(); try { c.drawImage(i, (b.left - r.left) * k, (b.top - r.top) * k, b.width * k, b.height * k); } catch (e) {} });
    return cv;
  };
  document.querySelectorAll('.shuffle').forEach(function (b) { b.addEventListener('click', deal); });
  window.lcShow = function (name, low) { lay(any(name), !low); };
  if (!theater) cuts.scene = function (n, boom, top) { lay(want || any(), !top, n, boom); };
  if (theater) lay('flower', true); else deal();
})();

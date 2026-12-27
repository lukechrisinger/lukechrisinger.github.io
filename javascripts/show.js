/* Which picture plays in the header (2026-12-26): each load and each Shuffle deals one of the paper theater films,
   "The Flower at the End" (flower.js), "The Moon's Bedtime" (bedtime.js), "The Bomb in the Cabbages" (cabbage.js),
   "Down the River" (river.js), "The Lullaby" (lullaby.js), "The Striped Barn" (barn.js), "Put That Light Out" (balloon.js), "Feeding Time" (feeding.js), "Stay for Tea" (tea.js), "Man Overboard" (overboard.js), "One More Chapter" (chapter.js) or "Is It Over Yet" (plane.js). Loaded after them. Only the dealt film's pictures are fetched, and the old film stays up until the new one is ready.
   With data-theater the picture is the whole page's background, which only the flower can be. lcShow('flower'),
   lcShow('bedtime'), lcShow('cabbage'), lcShow('river'), lcShow('lullaby'), lcShow('barn'), lcShow('balloon'), lcShow('feeding'), lcShow('tea'), lcShow('overboard'), lcShow('chapter') or lcShow('plane') forces one. */
(function () {
  var box = document.querySelector('.mast-show'), all = window.lcShows;
  if (!box || !all) return;
  var names = box.hasAttribute('data-theater') ? ['flower'] : ['flower', 'bedtime', 'cabbage', 'river', 'lullaby', 'barn', 'balloon', 'feeding', 'tea', 'overboard', 'chapter', 'plane'], busy = {}, now, want;
  function deal(name) {
    name = want = names.indexOf(name) >= 0 ? name : names[Math.floor(Math.random() * names.length)];
    if (!now) box.setAttribute('data-show', name); // the colour under the first picture (flower.css)
    if (name === now || busy[name]) return;
    busy[name] = true;
    all[name].ready(function () {
      busy[name] = false;
      if (want !== name || now === name) return; // dealt again meanwhile
      if (now) all[now].off();
      now = name; box.setAttribute('data-show', name); all[name].on();
    });
  }
  document.querySelectorAll('.shuffle').forEach(function (b) { b.addEventListener('click', function () { deal(); }); });
  window.lcShow = deal;
  deal();
})();

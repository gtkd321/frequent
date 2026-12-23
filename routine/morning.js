// Frequent Routine: Morning set. Adds morning groups once to saved data, before app.js runs.
(function () {
  var KEY = 'frequent-routine-v1', FLAG = 'morning-2026-12-23', S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { return; }
  if (!S || !S.groups || S.morningAdded === FLAG) return;
  var uid = function () { return Math.random().toString(36).slice(2, 9); };
  var G = function (cat, name, list) {
    var g = { id: uid(), cat: cat, name: name, type: 'check' }; S.groups.push(g);
    list.forEach(function (n) { S.items.push({ id: uid(), g: g.id, name: n, votes: 0 }); });
  };
  G('Morning movement', 'Wake-up', ['Weigh-in (same time daily)', 'Hip rock', 'Heel taps', 'Hip wiggle', 'Wall sit, 5 x 45 sec', 'Band side steps', 'Squats']);
  G('Morning movement', 'Brain-body', ['Tennis ball alternating wall catches', 'Cross-body march: opposite hand to opposite knee']);
  G('Morning movement', 'Gym (1 hour)', ['Sled drag and push', 'Lifting']);
  G('Focus', 'Phone-free block', ['Phone off until after Byzantine music', 'Byzantine music, 30 min (through Feb 7)', 'Walk about 2 miles']);
  S.morningAdded = FLAG;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
})();

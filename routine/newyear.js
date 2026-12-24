// Frequent Routine: New Year set. Adds two groups once to saved data, before app.js runs.
(function () {
  var KEY = 'frequent-routine-v1', FLAG = 'newyear-2027', S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { return; }
  if (!S || !S.groups || S.newYearAdded === FLAG) return;
  var uid = function () { return Math.random().toString(36).slice(2, 9); };
  var G = function (cat, name, list) {
    var g = { id: uid(), cat: cat, name: name, type: 'check' }; S.groups.push(g);
    list.forEach(function (n) { S.items.push({ id: uid(), g: g.id, name: n, votes: 0 }); });
  };
  G('New Year (from Jan 1)', 'Mouth and tongue (2x daily)', ['Tongue slide, x5', 'Tongue stretch to chin, hold 10 sec x5', 'Tongue-to-palate hold, 10 sec x10', 'Tongue left and right, 10 sec each', 'Jaw open with tongue on palate, hold 5 sec x3', 'Tongue pressure up and down, 10 sec x5']);
  G('New Year (from Jan 1)', 'Night and meds', ['Mandibular advancement device in (one more trial)', 'Morning jaw reset: gentle chew and jaw stretches', 'Lithium 150 mg (doctor-approved, no more)', 'Rate light sensitivity 0-10 and note triggers']);
  S.newYearAdded = FLAG;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
})();

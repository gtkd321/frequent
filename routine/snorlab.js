// Frequent Routine: SnoreLab baseline task. Adds three steps once, before app.js runs.
(function () {
  var KEY = 'frequent-routine-v1', FLAG = 'snorelab-2026-12-24', S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { return; }
  if (!S || !S.steps || S.snoreLabAdded === FLAG) return;
  var uid = function () { return Math.random().toString(36).slice(2, 9); };
  var mad = (S.items || []).filter(function (i) { return /^Mandibular advancement device/.test(i.name); })[0];
  var add = function (text) { S.steps.push({ id: uid(), item: mad ? mad.id : null, where: 'Bedtime', text: text, done: false }); };
  add('SnoreLab baseline: record 3 nights with no device, before Jan 1');
  add('SnoreLab: same phone spot and settings every night; note alcohol, congestion, sleep position');
  add('Start the mandibular device only after baseline is done; keep recording and compare scores');
  S.snoreLabAdded = FLAG;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
})();

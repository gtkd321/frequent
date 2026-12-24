// Frequent Workouts: starting weights, working weights and the five exercises to read before the gym. © 2026 Daniel Houlis.
// Loaded before app.js; everything here runs only when app.js calls it.
// Starting weight = what the machine or bar weighs empty (S.base). Working weight = the total you lift: the last one logged,
// or one you set yourself (S.work) if that is newer.
'use strict';

const BASE = { hack: 105, zercher: 45, deadlift: 45 };
const BARBELL = ['zercher', 'deadlift'];
const PLATES = [45, 35, 25, 10, 5, 2.5];
const baseOf = ex => (S.base && S.base[ex.id] != null) ? S.base[ex.id] : (BASE[ex.id] || 0);
// Round to something you can load: 5 lb total (2.5 a side) above the empty machine, never below it.
function loadable(ex, w) {
  const b = baseOf(ex); if (!b) return roundW(w);
  return b + Math.max(0, Math.round((w - b) / 5) * 5);
}
const emptyName = ex => BARBELL.includes(ex.id) ? 'empty bar' : 'empty machine';
const fmtW = (ex, w) => baseOf(ex) && w === baseOf(ex) ? emptyName(ex) : `${fmtNum(w)} lb`;
function perSide(ex, w) {
  const b = baseOf(ex); if (!b || !(w > 0)) return '';
  if (w < b) return `Less than the ${fmtNum(b)} lb ${emptyName(ex)}`;
  if (w === b) return `Just the ${emptyName(ex)}, no plates`;
  let side = (w - b) / 2; const out = [];
  for (const p of PLATES) while (side >= p - 1e-9) { out.push(p); side -= p; }
  if (side > 0.01) return `${fmtNum(b)} lb ${emptyName(ex)} + ${fmtNum((w - b) / 2)} lb each side`;
  return `${fmtNum(b)} lb ${emptyName(ex)} + ${out.join(' + ')} each side`;
}
// What to do next time: last log, with a newer working weight on top if you set one.
function nextVals(ex) {
  const last = lastOf(ex.id);
  const v = last ? (ex.k === 'time' ? { m: last.m } : { w: last.w, r: last.r, s: last.s }) : startOf(ex);
  const set = ex.k === 'load' && S.work && S.work[ex.id];
  if (set && (!last || set.t > (last.at || last.t))) v.w = set.w;
  return v;
}

// ---------- Weights sheet ----------
function weightsSheet(ex, back) {
  closeSheet(); $('#toast').classList.remove('on');
  let b = baseOf(ex), w = nextVals(ex).w; const b0 = b, w0 = w;
  const line = h('p', { class: 'sh-last', 'aria-live': 'polite' });
  const paint = () => {
    const keep = S.base; S.base = Object.assign({}, S.base, { [ex.id]: b });
    const max = Math.max(bestOf(ex.id), w);
    line.replaceChildren(...[perSide(ex, w), `Warm-ups: ${warmSets(ex, max).map(x => `${fmtW(ex, x.w)} × ${x.r}`).join(', then ')}`].filter(Boolean).map(t => h('span', { class: 'ln', text: t })));
    S.base = keep;
  };
  paint();
  openSheet(ex.n, [
    h('p', { class: 'sh-cue', text: ex.cue || '' }),
    h('div', { class: 'steps' },
      stepper('Starting weight', b, 5, 0, x => { b = x; paint(); }),
      stepper('Working weight', w, 5, 0, x => { w = x; paint(); })),
    h('p', { class: 'hint', text: 'Starting is the empty machine or bar. Leave it at 0 for dumbbells and weight stacks. Working is the total, plates included.' }),
    line,
    h('button', { class: 'btn go wide', type: 'button', text: 'Save weights', onclick: () => {
      if (b !== b0) S.base = Object.assign({}, S.base, { [ex.id]: b });
      if (w !== w0) S.work = Object.assign({}, S.work, { [ex.id]: { w, t: Date.now() } });
      save(); closeSheet(); render(); if (back) back(); else toast('Weights saved');
    } })]);
}
function openSheet(title, kids) {
  const box = h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'sh-h' }, h('h2', { text: title }), h('button', { class: 'close', type: 'button', 'aria-label': 'Close', text: '×', onclick: closeSheet })), kids);
  const wrap = h('div', { class: 'modal', onclick: e => { if (e.target === wrap) closeSheet(); } }, box);
  document.body.append(wrap); return box;
}

// ---------- Five for the gym ----------
// One each: knees and quads, back, push, hips and hamstrings, core. The one you have rested longest comes first.
const FIVE = [
  ['hack', 'legpress', 'goblet', 'splitsq', 'legext', 'zercher'],
  ['lowrow', 'seatrow', 'pulldown', 'facepull', 'reardelt', 'singlerow'],
  ['chestpress', 'shpress', 'pecfly', 'inclinepush', 'latraise'],
  ['legcurl', 'bridge', 'abd', 'pronecurl', 'add', 'deadlift'],
  ['pallof', 'deadbug', 'plank', 'suitcase', 'sideplank', 'birddog'],
];
function rankSlot(ids) {
  const t = ymd();
  const score = id => {
    const last = lastOf(id);
    if (!last) return id === 'hack' ? 99 : 3 - ids.indexOf(id) * 0.1;
    return Math.min(60, daysBetween(last.d, t));
  };
  return ids.filter(exById).sort((a, b) => score(b) - score(a));
}
const makeFive = k => ({ t: Date.now(), k, ids: FIVE.map(s => { const r = rankSlot(s); return r[k % r.length]; }) });
const loggedSince = (id, t) => S.log.find(e => e.ex === id && (e.at || e.t) >= t);
function five() {
  const P = S.five;
  const ok = P && Array.isArray(P.ids) && P.ids.length === 5 && P.ids.every(exById);
  // The list waits until you log from it. The day after that, a fresh five appears.
  const doneOn = ok ? P.ids.map(id => loggedSince(id, P.t)).filter(Boolean).map(e => ymd(new Date(e.at || e.t))).sort().pop() : null;
  if (!ok || (doneOn && doneOn < ymd())) { S.five = makeFive(0); save(); }
  return S.five;
}
function fiveCard() {
  const P = five(); const done = P.ids.filter(id => loggedSince(id, P.t)).length;
  const next = k => { S.five = makeFive(k); save(); render(); };
  if (done) return h('section', { class: 'five' },
    h('div', { class: 'calm-h' }, h('h2', { text: `Gym five · ${done} logged` }), h('button', { class: 'linkb', type: 'button', text: 'Show the next five', onclick: () => next(0) })),
    done < 5 ? h('button', { class: 'btn wide', type: 'button', text: 'Log the rest', onclick: afterGym }) : null);
  return h('section', { class: 'five' },
    h('div', { class: 'calm-h' }, h('h2', { text: 'Before the gym: your five' }), h('button', { class: 'linkb', type: 'button', text: 'Different five', onclick: () => next(P.k + 1) })),
    h('ol', {}, P.ids.map(id => { const ex = exById(id); const v = nextVals(ex);
      return h('li', {}, h('button', { type: 'button', onclick: () => ex.k === 'load' ? weightsSheet(ex) : sheet(ex) },
        h('b', { text: ex.n }), h('span', { class: 'v', text: fmtSet(ex, v) }),
        ex.k === 'load' && baseOf(ex) ? h('em', { text: perSide(ex, v.w) }) : null)); })),
    h('p', { class: 'hint five-n', text: 'Stop each working set with 2 or 3 reps left. Rest 2 to 3 minutes.' }),
    h('button', { class: 'btn go wide', type: 'button', text: 'Back from the gym? Log these', onclick: afterGym }));
}

// ---------- After the gym: all five on one screen ----------
function afterGym() {
  closeSheet(); $('#toast').classList.remove('on');
  const P = five(); let day = ymd();
  const rows = P.ids.filter(id => !loggedSince(id, P.t)).map(id => {
    const ex = exById(id); const lb = lastBurn(id);
    return { ex, on: true, open: false, v: nextVals(ex), bo: { on: ex.k === 'load', r: lb ? lb.r : BURN.reps } };
  });
  const valsOf = r => { const v = Object.assign({}, r.v); if (r.ex.k !== 'load') v.w = 0; else if (r.bo.on && v.w > 0) v.bo = { w: burnW(r.ex, v.w), r: r.bo.r }; return v; };
  const list = h('div', { class: 'list' }); const days = h('div', { class: 'chips', role: 'group', 'aria-label': 'When' });
  const goB = h('button', { class: 'btn go wide', type: 'button' });
  const paintGo = () => { const n = rows.filter(r => r.on).length; goB.textContent = n ? `Log ${n}` : 'Tick what you did'; goB.disabled = !n; };
  const paintDays = () => days.replaceChildren(...[ymd(), addDays(ymd(), -1)].map(d => h('button', { class: 'chip' + (d === day ? ' on' : ''), type: 'button', 'aria-pressed': String(d === day), text: niceDay(d), onclick: () => { day = d; paintDays(); } })));
  const paint = () => {
    list.replaceChildren(...rows.map(r => {
      const sum = h('span', { text: fmtSet(r.ex, valsOf(r)) });
      const upd = () => { sum.textContent = fmtSet(r.ex, valsOf(r)); };
      const cb = h('input', { type: 'checkbox', 'aria-label': 'Did ' + r.ex.n, onchange: e => { r.on = e.target.checked; paintGo(); } }); cb.checked = r.on;
      const reps = r.ex.u === 'sec' ? 'Seconds' : r.ex.u === 'lengths' ? 'Lengths' : 'Reps';
      return h('div', { class: 'ag' },
        h('div', { class: 'ex' }, cb,
          h('button', { class: 'name', type: 'button', 'aria-expanded': String(r.open), onclick: () => { const o = r.open; rows.forEach(x => x.open = false); r.open = !o; paint(); } }, h('b', { text: r.ex.n }), sum),
          h('span', { class: 'chg', 'aria-hidden': 'true', text: r.open ? 'Close' : 'Change' })),
        r.open ? h('div', { class: 'ag-b' },
          h('div', { class: 'steps' },
            r.ex.k === 'load' ? stepper('Pounds', r.v.w, 5, 0, x => { r.v.w = x; upd(); }) : null,
            stepper(reps, r.v.r, r.ex.u === 'sec' ? 5 : 1, 1, x => { r.v.r = x; upd(); }),
            stepper('Sets', r.v.s, 1, 1, x => { r.v.s = x; upd(); })),
          r.ex.k === 'load' ? h('div', { class: 'burn-r' },
            h('button', { class: 'chip' + (r.bo.on ? ' on' : ''), type: 'button', 'aria-pressed': String(r.bo.on), text: r.bo.on ? '✓ Burnout' : 'No burnout', onclick: () => { r.bo.on = !r.bo.on; paint(); } }),
            r.bo.on ? h('div', { class: 'steps one' }, stepper('Burnout reps', r.bo.r, 1, 1, x => { r.bo.r = x; upd(); })) : null) : null) : null);
    }));
    paintGo();
  };
  goB.onclick = () => {
    const pick = rows.filter(r => r.on); const before = S.log.slice(); let pts = 0;
    for (const r of pick) { const last = lastOf(r.ex.id); pts += makeEntry(r.ex, valsOf(r), last ? last.tw || 'Standard' : 'Standard', '', '', day).p; }
    save(); closeSheet(); paintMo(true); render();
    toast(`${pick.length} logged · +${pts} momentum`, () => { S.log = before; save(); paintMo(); render(); toast('Removed'); });
  };
  paintDays(); paint();
  openSheet('What did you do?', [
    h('p', { class: 'sh-cue', text: 'Untick anything you skipped. Tap a name to change the numbers.' }), days, list, goB]);
}

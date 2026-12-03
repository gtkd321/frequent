// Frequent Workouts: the calm plan. © 2026 Daniel Houlis.
// A rolling 7-day view of the three habits with the best evidence for anxiety, OCD symptoms and vagal (parasympathetic) tone:
// steady cardio, two full-body strength days and slow breathing at about 6 breaths a minute.
// Loaded before app.js; everything here runs only when app.js calls it.
'use strict';

const CALM = { cardioMin: 90, liftDays: 2, breathe: 3 };
// Full body, 8 exercises, 8–12 reps: the shape of the strength trial that cut worry in people with generalized anxiety.
const CALM_LIFT = ['legpress', 'chestpress', 'pulldown', 'seatrow', 'shpress', 'legcurl', 'bridge', 'pallof'];
const STRENGTH_G = ['legs', 'back', 'push', 'core'];

function calmWeek() {
  const t = ymd(); const since = addDays(t, -6);
  const wk = S.log.filter(e => e.d >= since && e.d <= t);
  let cardio = 0; const lift = new Set(); let breathe = 0;
  for (const e of wk) {
    const ex = exById(e.ex); if (!ex) continue;
    if (ex.id === 'breathe' || ex.id === 'yoga') breathe++;
    else if (ex.g === 'cardio' && ex.k === 'time') cardio += e.m || 0;
    else if (STRENGTH_G.includes(ex.g)) lift.add(e.d);
  }
  return { cardio, lift: lift.size, breathe };
}

function calmCard() {
  const w = calmWeek();
  const row = (label, have, goal, unit, hint, onclick) => {
    const done = have >= goal;
    return h('button', { class: 'calm-r' + (done ? ' done' : ''), type: 'button', onclick },
      h('span', { class: 'calm-t' }, h('b', { text: label }), h('em', { text: hint })),
      h('span', { class: 'calm-n', text: `${done ? '✓ ' : ''}${fmtNum(Math.min(have, 999))} / ${goal}${unit}` }),
      h('i', { class: 'calm-bar' }, h('i', { style: `width:${Math.min(100, have / goal * 100)}%` })));
  };
  return h('section', { class: 'calm' },
    h('div', { class: 'calm-h' }, h('h2', { text: 'Calm week' }), h('button', { class: 'linkb', type: 'button', text: 'Why these three', onclick: calmWhy })),
    row('Steady cardio', w.cardio, CALM.cardioMin, ' min', 'Moderate: talking takes a little effort', calmCardio),
    row('Full-body strength', w.lift, CALM.liftDays, ' days', '8 lifts, 8–12 reps, then a light burnout', calmLift),
    row('Breathing or yoga', w.breathe, CALM.breathe, '', 'Slow breathing at 6 a minute, or a yoga session', calmMind),
    h('p', { class: 'calm-f', text: 'Counts the last 7 days, so there is no Monday reset. Short bouts add up.' }));
}

function calmCardio() {
  const list = allEx().filter(e => e.g === 'cardio').sort((a, b) => freqScore(b.id) - freqScore(a.id));
  calmPick('Steady cardio', 'Aim for about 30 minutes, three times a week, at a pace where you can talk but not sing. Short bouts between lifts count toward the 90.', list);
}
function calmLift() {
  calmPick('Full-body strength', 'Two days a week. Warm up at 50% and 70%, do your working sets at 8–12 reps stopping when 2 more would be possible, then finish each lift with a burnout: half the weight, as many reps as you can.', CALM_LIFT.map(exById).filter(Boolean));
}
function calmMind() {
  calmPick('Breathing or yoga', 'Either one counts. Slow breathing fits right after a workout; yoga works any day, even a short flow.', ['breathe', 'yoga'].map(exById));
}
function calmPick(title, text, list) {
  closeSheet(); $('#toast').classList.remove('on');
  const box = h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'sh-h' }, h('h2', { text: title }), h('button', { class: 'close', type: 'button', 'aria-label': 'Close', text: '×', onclick: closeSheet })),
    h('p', { class: 'sh-cue', text }),
    h('div', { class: 'list' }, list.map(ex => exRow(ex))));
  const wrap = h('div', { class: 'modal', onclick: e => { if (e.target === wrap) closeSheet(); } }, box);
  document.body.append(wrap);
}

// ---------- Breathing pacer: 5 s in, 5 s out (6 breaths a minute) ----------
function pacer(getMin, setMin) {
  const IN = 5000, OUT = 5000;
  const ring = h('div', { class: 'pace-ring', 'aria-hidden': 'true' }, h('i'));
  const word = h('div', { class: 'pace-w', 'aria-live': 'polite', text: 'Ready' });
  const clock = h('div', { class: 'pace-c', text: '0:00' });
  const btn = h('button', { class: 'btn wide', type: 'button', text: 'Start the pacer' });
  let start = 0, timer = 0, phaseT = 0;
  const stop = (finished) => {
    clearInterval(timer); clearTimeout(phaseT); timer = 0; ring.classList.remove('in', 'out');
    const min = Math.max(1, Math.round((Date.now() - start) / 60000));
    if (start && Date.now() - start >= 30000) setMin(min);
    word.textContent = finished ? 'Done. Log it below.' : `Stopped at ${fmtClock(Date.now() - start)}`;
    btn.textContent = 'Start again'; start = 0;
  };
  const phase = (n) => {
    const inh = n % 2 === 0;
    ring.classList.toggle('in', inh); ring.classList.toggle('out', !inh);
    word.textContent = inh ? 'Breathe in through your nose' : 'Breathe out slowly';
    phaseT = setTimeout(() => phase(n + 1), inh ? IN : OUT);
  };
  btn.onclick = () => {
    if (timer) { stop(false); return; }
    start = Date.now(); btn.textContent = 'Stop';
    const goal = getMin() * 60000;
    timer = setInterval(() => { const ms = Date.now() - start; clock.textContent = fmtClock(ms); if (ms >= goal) stop(true); }, 250);
    phase(0);
  };
  const box = h('div', { class: 'pace' }, ring, word, clock, btn);
  // Stop quietly if the sheet closes mid-session.
  new MutationObserver((m, o) => { if (!box.isConnected) { clearInterval(timer); clearTimeout(phaseT); o.disconnect(); } }).observe(document.body, { childList: true });
  return box;
}
const fmtClock = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function calmWhy() {
  closeSheet();
  const a = (href, text) => h('a', { href, target: '_blank', rel: 'noopener', text });
  const box = h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Why these three' },
    h('div', { class: 'sh-h' }, h('h2', { text: 'Why these three' }), h('button', { class: 'close', type: 'button', 'aria-label': 'Close', text: '×', onclick: closeSheet })),
    h('p', {}, h('b', { text: 'Steady cardio. ' }), 'Moderate aerobic work about 30 minutes, three times a week, is enough to raise vagal heart-rate variability in people who were sedentary (', a('https://pubmed.ncbi.nlm.nih.gov/36360777/', 'meta-analysis'), '). The OCD exercise trials also used treadmill, bike and elliptical sessions at moderate intensity (', a('https://pubmed.ncbi.nlm.nih.gov/42129701/', 'review'), '). Across all exercise, moderate to hard effort helped anxiety more than easy effort (', a('https://pubmed.ncbi.nlm.nih.gov/36796860/', 'umbrella review'), ').'),
    h('p', {}, h('b', { text: 'Full-body strength. ' }), 'Resistance training reduced anxiety in randomized trials, in healthy people and in people with an illness (', a('https://pubmed.ncbi.nlm.nih.gov/28819746/', 'meta-analysis'), '). Low-to-moderate loads, under about 70% of your max, give the most reliable calming effect (', a('https://pmc.ncbi.nlm.nih.gov/articles/PMC4090891/', 'review'), '), so the working sets stop two reps short of failure.'),
    h('p', {}, h('b', { text: 'Burnouts. ' }), 'A burnout at half the weight is still a light load, inside the range those reviews favor. Finishing every lift this way is your own addition, from how bench press burnouts eased your chest; the trials did not test burnouts directly.'),
    h('p', {}, h('b', { text: 'Yoga. ' }), 'In the OCD exercise studies, yoga and tai chi helped about as much as aerobic exercise (', a('https://pubmed.ncbi.nlm.nih.gov/42129701/', 'review'), '), so a yoga session counts the same as a breathing session here.'),
    h('p', {}, h('b', { text: 'Slow breathing. ' }), 'Breathing around 6 times a minute raises vagally mediated heart-rate variability during and right after the session (', a('https://pubmed.ncbi.nlm.nih.gov/35623448/', 'meta-analysis'), '), and breathwork trials show small-to-medium drops in stress and anxiety (', a('https://pmc.ncbi.nlm.nih.gov/articles/PMC9828383/', 'meta-analysis'), '). After a workout is a good time, when the body is ready to switch down.'),
    h('p', { class: 'hint', text: 'For OCD, exercise helps alongside treatment rather than replacing it. Exposure and response prevention (ERP) is the main evidence-based therapy, and the randomized exercise trials so far are small and mixed. If the numbers here ever start to feel like something you have to check or complete, ignore the card. A missed day changes nothing.' }));
  const wrap = h('div', { class: 'modal', onclick: e => { if (e.target === wrap) closeSheet(); } }, box);
  document.body.append(wrap);
}

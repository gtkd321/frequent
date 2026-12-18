// Frequent Stuff. © 2026 Daniel Ilias Houlis. All rights reserved. Frequent is a trademark of Daniel Ilias Houlis.
// The physical development cycle. Each project (a spirulina tank, a printer, a compost pile) lists what it
// takes in and what it gives out. The Loop tab matches outputs to inputs to show how closed the system is.
// Each project sits in one phase: Grow (add capacity), Develop (rewire what you have) or Optimize (trim waste),
// like muscle growth after nerve training, or a chip maker's tick and tock.
// Logs and loop findings go to Frequent Notes through ../orbit.js. Storage: localStorage "fsf". Nothing leaves the device.
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
};
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const niceDay = d => { const t = ymd(), n = daysBetween(d, t); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : new Date(d + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const res = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
const list = s => [...new Set(String(s).split(',').map(res).filter(Boolean))];
const slug = s => res(s).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

// ---------- Phases ----------
const PH = {
  grow: { name: 'Grow', ask: 'What did you add or scale up?', next: 'develop',
    why: 'Add capacity: a bigger tank, a second tray, more hours. Like muscle growth, it only pays once the basics work.' },
  develop: { name: 'Develop', ask: 'What did you learn, fix or connect?', next: 'optimize',
    why: 'Rewire what you have: new skills, better connections between projects. Like the nerve training that comes before muscle growth.' },
  optimize: { name: 'Optimize', ask: 'What did you measure or trim?', next: 'grow',
    why: 'Measure and cut waste so the next round of growth starts from a tighter loop.' }
};
const SWITCH_LOGS = 8, SWITCH_DAYS = 21; // a phase has run its course after this many logs or days

// ---------- State ----------
const KEY = 'fsf';
const SEED = [
  ['Spirulina tank', 'develop', 'co2, nitrate, light, water', 'oxygen, biomass, phycocyanin'],
  ['Biofilter', 'grow', 'fish water, urine', 'nitrate'],
  ['Fish tank', 'grow', 'duckweed, biomass', 'fish water, fish'],
  ['Duckweed trays', 'grow', 'nitrate, water', 'duckweed'],
  ['Oyster mushrooms', 'grow', 'oxygen, straw', 'co2, mushrooms, spent substrate'],
  ['3D printer', 'develop', 'pla, biomass', 'parts'],
  ['Compost', 'grow', 'spent substrate, scraps', 'compost']
];
const blank = () => ({ v: 1, projects: [], ends: ['phycocyanin', 'fish', 'mushrooms', 'parts'], toNotes: true, sent: {}, seeded: false });
let S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return blank(); } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save. Storage may be full.'); } };

// ---------- Orbit ----------
// Sends once per key. Quiet mode (first run) only records what already exists so seeds don't flood Notes.
function send(text, tags, key, quiet) {
  if (key) { if (S.sent[key]) return; S.sent[key] = Date.now(); }
  if (!quiet && window.Orbit) Orbit.send('stuff', text, { tags: ['loop', ...tags], key });
}

// ---------- Loop ----------
function loop() {
  const m = {};
  const at = r => (m[r] = m[r] || { r, from: [], to: [] });
  for (const p of S.projects) { p.outs.forEach(r => at(r).from.push(p)); p.ins.forEach(r => at(r).to.push(p)); }
  const all = Object.values(m).map(x => Object.assign(x, {
    st: x.from.length && x.to.length ? 'closed' : x.from.length ? (S.ends.includes(x.r) ? 'kept' : 'orphan') : 'bought'
  }));
  const closed = all.filter(x => x.st === 'closed' || x.st === 'kept').length;
  return { all, pct: all.length ? Math.round(100 * closed / all.length) : 0 };
}
function checkLoop(quiet) {
  const L = loop();
  for (const x of L.all) if (x.st === 'orphan')
    send(`${cap(x.r)} comes out of ${names(x.from)} but nothing in the loop uses it yet. A new project could turn it into an input.`, ['orphan', slug(x.r)], 'orphan:' + x.r, quiet);
  for (const n of [50, 75, 90, 100]) if (L.pct >= n)
    send(`Your physical loop is ${L.pct}% closed: ${L.all.filter(x => x.st === 'bought').map(x => nice(x.r)).join(', ') || 'nothing'} still comes from outside.`, ['milestone'], 'closure:' + n, quiet);
  return L;
}
const nice = s => s.replace(/\bco2\b/g, 'CO₂').replace(/\bpla\b/g, 'PLA').replace(/\bpet\b/g, 'PET');
const cap = s => { s = nice(s); return s.charAt(0).toUpperCase() + s.slice(1); };
const names = ps => ps.map(p => p.name).join(' and ');

// ---------- Cycle ----------
function phaseInfo(p) {
  const logs = p.logs.filter(l => l.d >= p.since).length, days = daysBetween(p.since, ymd());
  const due = logs >= SWITCH_LOGS || days >= SWITCH_DAYS;
  return { logs, days, due, next: PH[p.phase].next };
}
function setPhase(p, ph) {
  p.phase = ph; p.since = ymd(); p.round = (p.round || 0) + 1; save();
  send(`${p.name} moved to ${PH[ph].name}. ${PH[ph].why}`, ['cycle', slug(p.name), ph], `phase:${p.id}:${p.round}`);
  render(); toast(`${p.name}: ${PH[ph].name}`);
}

// ---------- UI ----------
let tab = 'today', toastT;
function toast(msg) { $('#toastT').textContent = msg; const t = $('#toast'); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function go(t) { tab = t; document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); render(); window.scrollTo(0, 0); }
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => go(b.dataset.tab));
function sheet(title, body) {
  const close = () => { wrap.remove(); render(); };
  const wrap = h('div', { class: 'modal', onclick: e => { if (e.target === wrap) close(); } },
    h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'sh-h' }, h('h2', {}, title), h('button', { class: 'close', 'aria-label': 'Close', onclick: close }, '×')), body));
  document.body.append(wrap); wrap.close = close;
  const esc = e => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } }; document.addEventListener('keydown', esc);
  return wrap;
}
const pill = ph => h('span', { class: 'ph ph-' + ph }, PH[ph].name);

function render() {
  const L = loop();
  $('#moN').textContent = L.pct + '%';
  const m = $('#main'); m.replaceChildren();
  ({ today, loopTab, cycle })[tab === 'loop' ? 'loopTab' : tab](m, L);
}

function today(m, L) {
  m.append(h('h1', {}, 'Your projects'), h('p', { class: 'sub' }, `${S.projects.length} projects. The loop is ${L.pct}% closed.`));
  for (const p of S.projects) {
    const last = p.logs[p.logs.length - 1], pi = phaseInfo(p);
    m.append(h('article', { class: 'pj' },
      h('div', { class: 'pj-h' }, h('button', { class: 'pj-n', onclick: () => edit(p) }, p.name), pill(p.phase)),
      h('p', { class: 'flow' }, h('span', {}, nice(p.ins.join(', ')) || 'nothing'), h('span', { class: 'arr', 'aria-label': 'becomes' }, ' → '), h('b', {}, nice(p.outs.join(', ')) || 'nothing')),
      last ? h('p', { class: 'hint' }, `${niceDay(last.d)}: ${last.text}`) : null,
      pi.due ? h('p', { class: 'nudge' }, `Ready for ${PH[pi.next].name}? `, h('button', { class: 'btn sm', onclick: () => setPhase(p, pi.next) }, 'Switch')) : null,
      h('div', { class: 'row' }, h('button', { class: 'btn go', onclick: () => logIt(p) }, 'Log'))));
  }
  m.append(h('div', { class: 'row', style: 'margin-top:14px' }, h('button', { class: 'btn', onclick: () => edit() }, 'Add a project')));
  const recent = S.projects.flatMap(p => p.logs.map(l => ({ p, l }))).sort((a, b) => b.l.t - a.l.t).slice(0, 8);
  if (recent.length) {
    m.append(h('h2', {}, 'Recent'));
    for (const { p, l } of recent) m.append(h('p', { class: 'rec' }, h('b', {}, p.name), ` · ${niceDay(l.d)} · ${PH[l.ph].name}: ${l.text}`));
  }
  m.append(h('p', { class: 'foot hint' }, '© 2026 Daniel Ilias Houlis. Your projects stay on this device. ', h('a', { href: '../' }, 'More Frequent apps')));
}

function logIt(p) {
  const ta = h('textarea', { class: 'inp', rows: 4, placeholder: PH[p.phase].ask });
  const cb = h('input', { type: 'checkbox', id: 'toN' }); cb.checked = S.toNotes;
  const w = sheet(p.name, h('div', {},
    h('p', { class: 'sh-cue' }, pill(p.phase), ' ', PH[p.phase].ask),
    ta,
    h('label', { class: 'chk', for: 'toN' }, cb, ' Send to Notes'),
    h('div', { class: 'row' }, h('button', { class: 'btn go', onclick: () => {
      const text = ta.value.trim(); if (!text) return ta.focus();
      const l = { id: uid(), d: ymd(), t: Date.now(), ph: p.phase, text };
      p.logs.push(l); S.toNotes = cb.checked;
      if (cb.checked && window.Orbit) Orbit.send('stuff', `${p.name} (${PH[p.phase].name.toLowerCase()}): ${text}`, { tags: ['loop', slug(p.name), p.phase], key: l.id });
      save();
      const pi = phaseInfo(p);
      if (pi.due) send(`${p.name} has had ${pi.logs} logs over ${pi.days} days in ${PH[p.phase].name}. It may be time to ${PH[pi.next].name.toLowerCase()}: ${PH[pi.next].why}`, ['cycle', slug(p.name)], `suggest:${p.id}:${p.round || 0}`);
      w.close(); toast(cb.checked ? 'Logged and sent to Notes' : 'Logged');
    } }, 'Save log'))));
  ta.focus();
}

function edit(p) {
  const isNew = !p;
  const n = h('input', { class: 'inp', value: p ? p.name : '', placeholder: 'Name, like Spirulina tank' });
  const i = h('input', { class: 'inp', value: p ? p.ins.join(', ') : '', placeholder: 'Takes in, separated by commas' });
  const o = h('input', { class: 'inp', value: p ? p.outs.join(', ') : '', placeholder: 'Gives out, separated by commas' });
  const ph = h('select', { class: 'inp' }, ...Object.entries(PH).map(([k, v]) => h('option', { value: k, selected: (p ? p.phase : 'grow') === k }, v.name)));
  const w = sheet(isNew ? 'Add a project' : p.name, h('div', {},
    h('div', { class: 'lab' }, 'Name'), n, h('div', { class: 'lab' }, 'Takes in'), i, h('div', { class: 'lab' }, 'Gives out'), o, h('div', { class: 'lab' }, 'Phase'), ph,
    h('div', { class: 'row', style: 'margin-top:12px' },
      h('button', { class: 'btn go', onclick: () => {
        if (!n.value.trim()) return n.focus();
        const q = p || { id: uid(), since: ymd(), logs: [] };
        Object.assign(q, { name: n.value.trim(), ins: list(i.value), outs: list(o.value) });
        if (q.phase !== ph.value) { q.phase = ph.value; q.since = ymd(); }
        if (isNew) S.projects.push(q);
        save(); checkLoop(); save(); w.close(); toast(isNew ? 'Project added' : 'Saved');
      } }, 'Save'),
      isNew ? null : h('button', { class: 'btn ghost', onclick: () => { if (!confirm(`Delete ${p.name} and its logs?`)) return; S.projects = S.projects.filter(x => x !== p); save(); w.close(); toast('Deleted'); } }, 'Delete'))));
  n.focus();
}

const ST = { closed: ['Closed', 'made and used in the loop'], kept: ['Kept', 'a finished product you keep or eat'], orphan: ['No use yet', 'made, but nothing uses it'], bought: ['From outside', 'used, but nothing here makes it'] };
function loopTab(m, L) {
  m.append(h('h1', {}, 'The loop'), h('p', { class: 'sub' }, `${L.pct}% closed. Every output that feeds another project, or that you keep, closes a link.`),
    h('div', { class: 'bar', role: 'img', 'aria-label': L.pct + '% closed' }, h('i', { style: `width:${L.pct}%` })));
  for (const st of ['orphan', 'bought', 'closed', 'kept']) {
    const xs = L.all.filter(x => x.st === st).sort((a, b) => a.r.localeCompare(b.r)); if (!xs.length) continue;
    m.append(h('h2', {}, ST[st][0], h('span', { class: 'n' }, ` · ${ST[st][1]}`)));
    for (const x of xs) m.append(h('div', { class: 'rs rs-' + st },
      h('b', {}, cap(x.r)),
      h('span', { class: 'hint' }, [x.from.length ? 'from ' + names(x.from) : '', x.to.length ? 'into ' + names(x.to) : ''].filter(Boolean).join(' · ')),
      st === 'orphan' ? h('button', { class: 'btn sm', onclick: () => { S.ends.push(x.r); save(); checkLoop(); save(); render(); toast(`${cap(x.r)} marked as kept`); } }, 'I keep this') : null,
      st === 'kept' ? h('button', { class: 'btn sm ghost', onclick: () => { S.ends = S.ends.filter(r => r !== x.r); save(); render(); } }, 'Undo') : null));
  }
}

function cycle(m) {
  m.append(h('h1', {}, 'The cycle'),
    h('p', { class: 'sub' }, 'Growth adds more. Development rewires what you have. Alternate them, then trim, then grow again.'));
  for (const [k, v] of Object.entries(PH)) m.append(h('div', { class: 'cy' }, pill(k), h('p', {}, v.why)));
  m.append(h('h2', {}, 'Where each project is'));
  for (const p of S.projects) {
    const pi = phaseInfo(p);
    m.append(h('div', { class: 'rs' }, h('b', {}, p.name), pill(p.phase),
      h('span', { class: 'hint' }, `${pi.days} days · ${pi.logs} logs`),
      h('button', { class: 'btn sm' + (pi.due ? ' go' : ''), onclick: () => setPhase(p, pi.next) }, `To ${PH[pi.next].name}`)));
  }
  m.append(h('h2', {}, 'Your data'),
    h('div', { class: 'row' },
      h('button', { class: 'btn', onclick: backup }, 'Save a backup file'),
      h('label', { class: 'btn' }, 'Restore', h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: restore }))),
    h('p', { class: 'hint' }, 'Everything stays in this browser. Logs you send also land in Frequent Notes.'));
}
function backup() {
  const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })), download: `frequent-stuff-${ymd()}.json` });
  document.body.append(a); a.click(); a.remove();
}
function restore(e) {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { const d = JSON.parse(t); if (!Array.isArray(d.projects)) throw 0; S = Object.assign(blank(), d); save(); render(); toast('Restored'); }).catch(() => toast('That file is not a Frequent Stuff backup'));
}

// First run: plant the example loop quietly.
if (!S.seeded) {
  S.projects = SEED.map(([name, phase, i, o]) => ({ id: uid(), name, phase, since: ymd(), ins: list(i), outs: list(o), logs: [] }));
  S.seeded = true; checkLoop(true); save();
}
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

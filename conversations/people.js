// Frequent Conversations: People and Insights. © 2026 Daniel Houlis. All rights reserved.
// A private notebook of the people you talk to, Obsidian-style: #tags and [[links]] in notes,
// a log of each conversation, and insights that compare scripts and styles (A/B) on your real results.
// Stored with everything else in localStorage "fcv" (S.people). Nothing leaves this device unless you export it.
'use strict';

const OUTCOME = { good: 'Went well', ok: 'Okay', flat: 'Fizzled' };
const REPLY = { typical: 'Like most', warm: 'Warm', cold: 'Cold' };
const STYLE_SUGGEST = ['playful', 'direct', 'fm-dj', 'mirror', 'label', 'question-led', 'story-led', 'humor', 'big-talk'];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const niceDate = d => new Date(d + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.slice(0, 4) === today().slice(0, 4) ? undefined : 'numeric' });
const ago = d => { const n = Math.round((new Date(today() + 'T12:00') - new Date(d + 'T12:00')) / 864e5); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 14 ? `${n} days ago` : n < 60 ? `${Math.round(n / 7)} weeks ago` : `${Math.round(n / 30)} months ago`; };
const normTag = t => t.replace(/^#+/, '').trim().toLowerCase().replace(/[^\p{L}\p{N}_/-]+/gu, '-').replace(/^-|-$/g, '');
const notesTags = txt => [...(txt || '').matchAll(/(^|\s)#([\p{L}\p{N}_/-]+)/gu)].map(m => normTag(m[2]));

function people() { return S.people || (S.people = []); }
function personTags(p) { return [...new Set([...(p.tags || []), ...notesTags(p.notes), ...(p.convos || []).flatMap(c => notesTags(`${c.worked} ${c.didnt} ${c.next}`))])].filter(Boolean); }
function lastConvo(p) { return (p.convos || []).slice().sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id))[0]; }
function findPerson(name) { const n = name.trim().toLowerCase(); return people().find(p => p.name.trim().toLowerCase() === n); }

// Obsidian-style rendering: #tag chips and [[Name]] links. Plain text otherwise, line breaks kept.
function richText(txt, onTag) {
  const out = h('div', { class: 'rich' });
  for (const line of (txt || '').split('\n')) {
    const p = h('p', {});
    const re = /\[\[([^\]]+)\]\]|(^|\s)#([\p{L}\p{N}_/-]+)/gu; let last = 0, m;
    while ((m = re.exec(line))) {
      p.append(line.slice(last, m.index));
      if (m[1]) {
        const name = m[1]; const target = findPerson(name);
        p.append(h('button', { class: 'wikilink' + (target ? '' : ' new'), onclick: () => { if (target) openPerson(target.id); else { const np = addPerson(name); openPerson(np.id); } } }, name));
      } else { p.append(m[2]); const t = normTag(m[3]); p.append(h('button', { class: 'tag', onclick: () => onTag && onTag(t) }, '#' + t)); }
      last = re.lastIndex;
    }
    p.append(line.slice(last)); out.append(p);
  }
  return out;
}

function addPerson(name) {
  const p = { id: uid(), name: name.trim() || 'New person', where: '', tags: [], notes: '', created: today(), convos: [] };
  people().push(p); save(); return p;
}

// ---------- People list ----------
let peopleQuery = '', peopleTag = '';
function renderPeople() {
  if (current && current.person) return renderPerson(current.person);
  const top = h('div', { class: 'title-row' }, h('h1', {}, 'People'), h('button', { class: 'btn go', onclick: () => newPersonSheet() }, '+ Person'));
  main.append(top);
  const list = people();
  if (!list.length) {
    main.append(h('div', { class: 'empty' },
      h('p', {}, h('b', {}, 'Keep notes on the people you talk to.')),
      h('p', {}, 'Log each conversation, what worked and what to pick up next time. Tag people with #tags, link them with [[names]], and Insights will show which scripts and styles work best for you.'),
      h('p', { class: 'hint' }, 'Private: it stays on this device unless you export it.')));
    main.append(exportRow());
    return;
  }
  const search = h('input', { class: 'search', type: 'search', placeholder: 'Search names, #tags, notes', value: peopleQuery, 'aria-label': 'Search people' });
  search.addEventListener('input', () => { peopleQuery = search.value; drawList(); });
  main.append(search);
  const counts = {};
  list.forEach(p => personTags(p).forEach(t => counts[t] = (counts[t] || 0) + 1));
  const tags = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 14);
  if (tags.length) {
    main.append(h('div', { class: 'filters' }, h('button', { class: 'chip' + (peopleTag ? '' : ' on'), onclick: () => { peopleTag = ''; render(); } }, 'All'),
      ...tags.map(([t, n]) => h('button', { class: 'chip' + (peopleTag === t ? ' on' : ''), onclick: () => { peopleTag = peopleTag === t ? '' : t; render(); } }, `#${t} `, h('small', {}, n)))));
  }
  const box = h('div', {}); main.append(box);
  function drawList() {
    const q = peopleQuery.trim().toLowerCase().replace(/^#/, '');
    const shown = list.filter(p => (!peopleTag || personTags(p).includes(peopleTag)) &&
      (!q || [p.name, p.where, p.notes, personTags(p).join(' '), ...(p.convos || []).map(c => `${c.worked} ${c.didnt} ${c.next}`)].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => ((lastConvo(b) || {}).date || b.created).localeCompare((lastConvo(a) || {}).date || a.created));
    box.replaceChildren();
    if (!shown.length) { box.append(h('p', { class: 'empty' }, 'No one matches.')); return; }
    const l = h('div', { class: 'list' });
    for (const p of shown) {
      const lc = lastConvo(p);
      const sub = lc ? (lc.next ? `Pick up: ${lc.next}` : `${OUTCOME[lc.outcome] || 'Talked'} \u00b7 ${ago(lc.date)}`) : (p.where || 'No conversations yet');
      l.append(h('button', { class: 'row-b', onclick: () => openPerson(p.id) },
        h('span', { class: 'avatar', 'aria-hidden': 'true' }, (p.name.trim()[0] || '?').toUpperCase()),
        h('span', { class: 'name' }, h('b', {}, p.name), h('span', {}, sub)),
        h('em', {}, lc ? ago(lc.date) : 'New')));
    }
    box.append(l);
  }
  drawList();
  main.append(exportRow());
}

function exportRow() {
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  file.addEventListener('change', () => restoreBackup(file.files[0]));
  return h('div', { class: 'row export' },
    h('button', { class: 'btn ghost', onclick: exportObsidian }, 'Export for Obsidian'),
    h('button', { class: 'btn ghost', onclick: saveBackup }, 'Save a backup'),
    h('label', { class: 'btn ghost' }, 'Restore backup', file));
}

function openPerson(id) {
  tab = 'people';
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'people'));
  current = { person: id }; render(); scrollTo(0, 0);
}

function newPersonSheet() {
  const name = h('input', { class: 'search', placeholder: 'Name or nickname', 'aria-label': 'Name' });
  const where = h('input', { class: 'search', placeholder: 'Where you met (Hinge, Maria\u2019s party, The Classy Cruet\u2026)', 'aria-label': 'Where you met' });
  const s = sheet('New person', h('div', { class: 'form' }, name, where,
    h('button', { class: 'btn go wide', onclick: () => { if (!name.value.trim()) { name.focus(); return; } const p = addPerson(name.value); p.where = where.value.trim(); save(); s.remove(); openPerson(p.id); } }, 'Add')));
  name.focus();
}

// ---------- One person ----------
function renderPerson(id) {
  const p = people().find(x => x.id === id);
  if (!p) { current = null; return render(); }
  const goTag = t => { current = null; peopleTag = t; peopleQuery = ''; render(); };
  main.append(h('div', { class: 'card-h' }, h('button', { class: 'back', 'aria-label': 'Back to people', onclick: () => { current = null; render(); } }, '\u2190'), h('p', { class: 'k' }, 'Person')));

  const nameEl = h('h1', { class: 'editable', contenteditable: 'plaintext-only', spellcheck: 'false', 'aria-label': 'Name' }, p.name);
  nameEl.addEventListener('blur', () => { const v = nameEl.textContent.trim(); if (v && v !== p.name) { p.name = v; save(); } else nameEl.textContent = p.name; });
  nameEl.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nameEl.blur(); } });
  const where = h('input', { class: 'inline', value: p.where || '', placeholder: 'Where you met', 'aria-label': 'Where you met' });
  where.addEventListener('change', () => { p.where = where.value.trim(); save(); });
  main.append(nameEl, where);

  // Tags
  const tagBox = h('div', { class: 'tagline' });
  const drawTags = () => {
    tagBox.replaceChildren(...personTags(p).map(t => h('span', { class: 'tag' }, h('button', { class: 'tag-t', onclick: () => goTag(t) }, '#' + t),
      (p.tags || []).includes(t) ? h('button', { class: 'tag-x', 'aria-label': `Remove #${t}`, onclick: () => { p.tags = p.tags.filter(x => x !== t); save(); drawTags(); } }, '\u00d7') : null)));
    const add = h('input', { class: 'tag-in', placeholder: '+ #tag', 'aria-label': 'Add a tag' });
    add.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ' || e.key === ',') { e.preventDefault(); commit(); } });
    add.addEventListener('blur', commit);
    function commit() { const t = normTag(add.value); if (t) { p.tags = [...new Set([...(p.tags || []), t])]; save(); drawTags(); tagBox.querySelector('.tag-in').focus(); } }
    tagBox.append(add);
  };
  drawTags(); main.append(tagBox);

  // Pick up where you left off
  const lc = lastConvo(p);
  const pick = h('section', { class: 'pickup' }, h('p', { class: 'lab' }, 'Pick up where you left off'));
  if (lc) {
    pick.append(h('p', { class: 'hint' }, `Last talked ${ago(lc.date)}${lc.script && BY_ID[lc.script] ? ' \u00b7 ' + BY_ID[lc.script].title : ''}`));
    if (lc.next) pick.append(h('p', { class: 'pick-next' }, lc.next));
    else pick.append(h('p', {}, 'No note for next time. Add one when you log.'));
    if (lc.worked) pick.append(h('p', { class: 'pick-ok' }, h('b', {}, 'Worked: '), lc.worked));
    const loops = (p.convos || []).filter(c => c.loop && !c.loopClosed);
    if (loops.length) pick.append(h('p', { class: 'pick-loop' }, h('b', {}, 'Open loop to close: '), loops[0].loopText || 'You planted one. Close it.'));
  } else pick.append(h('p', {}, 'Log your first conversation, and the next time you see them this tells you where to pick up.'));
  pick.append(h('button', { class: 'btn go wide', onclick: () => logSheet(p) }, 'Log a conversation'));
  main.append(pick);

  // Notes, Obsidian-style
  main.append(h('p', { class: 'lab sp' }, 'Notes'));
  const notesWrap = h('div', { class: 'notes' });
  const showNotes = () => {
    notesWrap.replaceChildren(p.notes ? richText(p.notes, goTag) : h('p', { class: 'hint' }, 'Things they love, family, plans, inside jokes. Use #tags and [[names]].'),
      h('button', { class: 'btn ghost', onclick: editNotes }, p.notes ? 'Edit notes' : 'Add notes'));
  };
  const editNotes = () => {
    const ta = h('textarea', { class: 'ta', rows: 7, 'aria-label': 'Notes', placeholder: 'Loves #hiking. Sister is [[Elena]]. Wants to visit Crete.' }, p.notes || '');
    notesWrap.replaceChildren(ta, h('div', { class: 'row end' }, h('button', { class: 'btn go', onclick: () => { p.notes = ta.value; save(); render(); } }, 'Done')));
    ta.focus();
  };
  showNotes(); main.append(notesWrap);

  // Backlinks
  const back = people().filter(o => o.id !== p.id && new RegExp(`\\[\\[${p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]\\]`, 'i').test(o.notes + (o.convos || []).map(c => c.worked + c.didnt + c.next).join(' ')));
  if (back.length) main.append(h('p', { class: 'hint' }, 'Mentioned by ', ...back.flatMap((o, i) => [i ? ', ' : '', h('button', { class: 'wikilink', onclick: () => openPerson(o.id) }, o.name)])));

  // Timeline
  main.append(h('p', { class: 'lab sp' }, `Conversations \u00b7 ${(p.convos || []).length}`));
  const tl = h('div', { class: 'timeline' });
  for (const c of (p.convos || []).slice().sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id))) {
    tl.append(h('article', { class: 'entry' },
      h('div', { class: 'entry-h' }, h('b', {}, niceDate(c.date)),
        c.script && BY_ID[c.script] ? h('span', {}, BY_ID[c.script].title) : null,
        h('button', { class: 'btn ghost sm', onclick: () => logSheet(p, c) }, 'Edit')),
      h('div', { class: 'badges' },
        c.outcome ? h('span', { class: 'badge ' + c.outcome }, OUTCOME[c.outcome]) : null,
        c.reply ? h('span', { class: 'badge' }, REPLY[c.reply] + ' reply') : null,
        c.loop ? h('span', { class: 'badge loopb' + (c.loopClosed ? ' closed' : '') }, c.loopClosed ? 'Loop closed' : 'Loop open') : null,
        ...(c.styles || []).map(s => h('span', { class: 'tag' }, '#' + s))),
      c.worked ? h('div', { class: 'ent-f' }, h('small', {}, 'Worked'), richText(c.worked, goTag)) : null,
      c.didnt ? h('div', { class: 'ent-f' }, h('small', {}, 'Didn\u2019t'), richText(c.didnt, goTag)) : null,
      c.next ? h('div', { class: 'ent-f' }, h('small', {}, 'Next time'), richText(c.next, goTag)) : null,
      c.loop && !c.loopClosed ? h('button', { class: 'btn ghost sm', onclick: () => { c.loopClosed = true; save(); render(); } }, 'Mark loop closed') : null));
  }
  if (!(p.convos || []).length) tl.append(h('p', { class: 'hint' }, 'Nothing logged yet.'));
  main.append(tl);

  // Delete with an in-page confirm
  const del = h('div', { class: 'row end danger' });
  const askDel = () => del.replaceChildren(h('span', { class: 'hint' }, `Delete ${p.name} and all notes?`),
    h('button', { class: 'btn', onclick: () => del.replaceChildren(delBtn) }, 'Keep'),
    h('button', { class: 'btn red', onclick: () => { S.people = people().filter(x => x.id !== p.id); (p.convos || []).forEach(c => untally(c)); save(); current = null; render(); toast(`Deleted ${p.name}.`); } }, 'Delete'));
  const delBtn = h('button', { class: 'btn ghost', onclick: askDel }, 'Delete person');
  del.append(delBtn); main.append(del);
}

// Real tries feed each script's odds (S.real), so the simulation learns from your own log.
function tally(c) { if (c.script && c.reply && BY_ID[c.script]) { const r = S.real[c.script] || (S.real[c.script] = {}); r[c.reply] = (r[c.reply] || 0) + 1; } }
function untally(c) { if (c.script && c.reply && S.real[c.script] && S.real[c.script][c.reply] > 0) S.real[c.script][c.reply]--; }

function chipGroup(opts, value, multi) {
  let val = multi ? new Set(value || []) : value || '';
  const el = h('div', { class: 'chips' });
  const draw = () => el.replaceChildren(...Object.entries(opts).map(([k, label]) => h('button', { type: 'button', class: 'chip' + ((multi ? val.has(k) : val === k) ? ' on' : ''), 'aria-pressed': String(multi ? val.has(k) : val === k),
    onclick: () => { if (multi) { val.has(k) ? val.delete(k) : val.add(k); } else val = val === k ? '' : k; draw(); } }, label)));
  draw();
  return { el, get: () => multi ? [...val] : val, add: k => { if (multi) { val.add(k); opts[k] = opts[k] || '#' + k; draw(); } } };
}

function logSheet(p, existing, preset) {
  const c = existing || Object.assign({ id: uid(), date: today(), script: '', reply: '', outcome: '', styles: [], loop: false, loopText: '', worked: '', didnt: '', next: '' }, preset || {});
  const date = h('input', { type: 'date', class: 'search', value: c.date, 'aria-label': 'Date' });
  const script = h('select', { class: 'search', 'aria-label': 'Script used' }, h('option', { value: '' }, 'No script / free talk'),
    ...['dating', 'sales'].map(tr => h('optgroup', { label: tr === 'dating' ? 'Dating' : 'Sales' }, ...SCRIPTS.filter(s => s.track === tr).map(s => h('option', { value: s.id, selected: s.id === c.script }, s.title)))));
  const reply = chipGroup({ ...REPLY }, c.reply);
  const outcome = chipGroup({ ...OUTCOME }, c.outcome);
  const styleOpts = Object.fromEntries([...new Set([...STYLE_SUGGEST, ...allStyles(), ...(c.styles || [])])].map(s => [s, '#' + s]));
  const styles = chipGroup(styleOpts, c.styles, true);
  const newStyle = h('input', { class: 'tag-in', placeholder: '+ your own #style', 'aria-label': 'Add a style' });
  newStyle.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const t = normTag(newStyle.value); if (t) styles.add(t); newStyle.value = ''; } });
  const loop = h('input', { type: 'checkbox', checked: c.loop });
  const loopText = h('input', { class: 'search', value: c.loopText || '', placeholder: 'The loop you opened (e.g. \u201cI\u2019ll tell you how I met Maria\u201d)', 'aria-label': 'Loop you opened' });
  const sync = () => { loopText.hidden = !loop.checked; const sc = BY_ID[script.value]; if (loop.checked && !loopText.value && sc && sc.loop) loopText.value = sc.loop.plant; }; loop.addEventListener('change', sync); sync();
  script.addEventListener('change', () => { const sc = BY_ID[script.value]; if (sc && sc.loop && !loopText.value) loopText.value = sc.loop.plant; });
  const ta = (v, ph, label) => h('textarea', { class: 'ta', rows: 2, placeholder: ph, 'aria-label': label }, v || '');
  const worked = ta(c.worked, 'The highlight question landed. They lit up about #sailing.', 'What worked');
  const didnt = ta(c.didnt, 'I talked too long about work.', 'What didn\u2019t');
  const next = ta(c.next, 'Ask how her sister\u2019s baby news went. Close the Maria story.', 'Pick up next time');
  const field = (label, el) => h('div', { class: 'field' }, h('p', { class: 'lab' }, label), el);
  const s = sheet(existing ? 'Edit conversation' : `Talked with ${p.name}`, h('div', { class: 'form' },
    field('When', date), field('Script you used', script), field('How they replied', reply.el), field('How it went', outcome.el),
    field('Your style', h('div', {}, styles.el, newStyle)),
    h('label', { class: 'check' }, loop, ' I opened a curiosity loop'), loopText,
    field('What worked', worked), field('What didn\u2019t', didnt), field('Pick up next time', next),
    h('div', { class: 'row end' },
      existing ? h('button', { class: 'btn ghost', onclick: () => { untally(c); p.convos = p.convos.filter(x => x.id !== c.id); save(); s.remove(); render(); toast('Conversation deleted.'); } }, 'Delete') : null,
      h('button', { class: 'btn go', onclick: () => {
        if (existing) untally(c);
        Object.assign(c, { date: date.value || today(), script: script.value, reply: reply.get(), outcome: outcome.get(), styles: styles.get(), loop: loop.checked, loopText: loop.checked ? loopText.value.trim() : '', worked: worked.value.trim(), didnt: didnt.value.trim(), next: next.value.trim() });
        tally(c);
        if (!existing) (p.convos || (p.convos = [])).push(c);
        save(); s.remove(); openPerson(p.id); toast('Saved.');
      } }, 'Save'))));
  return s;
}

function allStyles() { return [...new Set(people().flatMap(p => (p.convos || []).flatMap(c => c.styles || [])))]; }

// From a practice rep: pick (or add) the person you actually tried it on.
function logFromPractice(sc, replyKind) {
  const q = h('input', { class: 'search', placeholder: 'Who was it? Type a name', 'aria-label': 'Person' });
  const list = h('div', { class: 'list pick-list' });
  const draw = () => {
    const v = q.value.trim().toLowerCase();
    const shown = people().filter(p => !v || p.name.toLowerCase().includes(v)).slice(0, 6);
    list.replaceChildren(...shown.map(p => h('button', { class: 'row-b', onclick: () => go(p) }, h('span', { class: 'avatar' }, p.name[0].toUpperCase()), h('span', { class: 'name' }, h('b', {}, p.name)))),
      v && !findPerson(v) ? h('button', { class: 'row-b', onclick: () => go(addPerson(q.value)) }, h('span', { class: 'avatar' }, '+'), h('span', { class: 'name' }, h('b', {}, `Add \u201c${q.value.trim()}\u201d`))) : null);
  };
  q.addEventListener('input', draw);
  const s = sheet('Log it with a person', h('div', { class: 'form' }, q, list));
  draw(); q.focus();
  function go(p) {
    s.remove();
    // The practice chip already counted this real try; the log entry takes it over so it isn't counted twice.
    untally({ script: sc.id, reply: replyKind });
    logSheet(p, null, { script: sc.id, reply: replyKind, loop: false });
  }
}

function sheet(title, body) {
  const m = h('div', { class: 'modal', onclick: ev => { if (ev.target === m) close(); } },
    h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'sh-h' }, h('h2', {}, title), h('button', { class: 'close', 'aria-label': 'Close', onclick: () => close() }, '\u00d7')), body));
  const esc = ev => { if (ev.key === 'Escape') close(); };
  function close() { m.remove(); removeEventListener('keydown', esc); }
  addEventListener('keydown', esc);
  m.remove = (orig => function () { removeEventListener('keydown', esc); orig.call(m); })(m.remove);
  document.body.append(m);
  return m;
}

// ---------- Insights: A/B on your real conversations ----------
function renderInsights() {
  main.append(h('h1', {}, 'Insights'));
  const convos = people().flatMap(p => (p.convos || []).map(c => ({ ...c, person: p })));
  const rated = convos.filter(c => c.outcome);
  if (!rated.length) {
    main.append(h('div', { class: 'empty' }, h('p', {}, h('b', {}, 'Your A/B results show up here.')),
      h('p', {}, 'Each time you log a conversation with a person, mark how it went. Insights compares scripts, styles, curiosity loops and the kinds of people you talk to.')));
  } else {
    main.append(h('p', { class: 'sub' }, `${rated.length} rated conversation${rated.length > 1 ? 's' : ''} with ${new Set(rated.map(c => c.person.id)).size} ${new Set(rated.map(c => c.person.id)).size > 1 ? 'people' : 'person'}. Green is the share that went well. Under 5 is a hint, not a result.`));
    const group = (title, keyFn, label) => {
      const g = {};
      for (const c of rated) for (const k of [].concat(keyFn(c) || [])) { if (!k) continue; (g[k] || (g[k] = { n: 0, good: 0, warm: 0, rn: 0 })); g[k].n++; if (c.outcome === 'good') g[k].good++; if (c.reply) { g[k].rn++; if (c.reply === 'warm') g[k].warm++; } }
      const rows = Object.entries(g).sort((a, b) => (b[1].good / b[1].n) - (a[1].good / a[1].n) || b[1].n - a[1].n);
      if (!rows.length) return;
      main.append(h('p', { class: 'group' }, title));
      main.append(h('div', { class: 'list ab' }, ...rows.map(([k, v]) => h('div', { class: 'ab-row' + (v.n < 5 ? ' thin' : '') },
        h('span', { class: 'ab-k' }, label(k)),
        h('span', { class: 'ab-bar' }, h('i', { style: `width:${Math.round(v.good / v.n * 100)}%` })),
        h('span', { class: 'ab-n' }, `${Math.round(v.good / v.n * 100)}% \u00b7 ${v.n}`)))));
    };
    group('Scripts', c => c.script || 'free', k => k === 'free' ? 'No script' : (BY_ID[k] ? BY_ID[k].title : k));
    group('Styles', c => c.styles, k => '#' + k);
    group('Curiosity loops', c => c.loop ? 'loop' : 'noloop', k => k === 'loop' ? 'Opened a loop' : 'No loop');
    group('Kinds of people', c => personTags(c.person), k => '#' + k);
    group('Dating vs. sales', c => c.script && BY_ID[c.script] ? BY_ID[c.script].track : null, k => k === 'dating' ? 'Dating' : 'Sales');

    const lessons = convos.filter(c => c.worked || c.didnt).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
    if (lessons.length) {
      main.append(h('p', { class: 'group' }, 'Lately you noticed'));
      main.append(h('div', { class: 'timeline' }, ...lessons.map(c => h('article', { class: 'entry' },
        h('div', { class: 'entry-h' }, h('button', { class: 'wikilink', onclick: () => openPerson(c.person.id) }, c.person.name), h('span', {}, niceDate(c.date))),
        c.worked ? h('p', { class: 'pick-ok' }, h('b', {}, 'Worked: '), c.worked) : null,
        c.didnt ? h('p', { class: 'pick-no' }, h('b', {}, 'Didn\u2019t: '), c.didnt) : null))));
    }
  }
  renderMaxims();
  main.append(h('p', { class: 'group' }, 'The experts'));
  main.append(h('p', { class: 'sub' }, 'Every move is graded by one of these ideas. Tap a name anywhere to see it.'));
  renderExpertCards();
  main.append(h('p', { class: 'foot' }, 'Reply odds are estimates written from these ideas, not measured rates. Log real tries and each script switches to your own numbers after five.'));
}

// ---------- Export: Obsidian vault (zip of Markdown) and JSON backup ----------
function personMd(p) {
  const tags = personTags(p);
  const lines = ['---', `tags: [${tags.map(t => JSON.stringify(t)).join(', ')}]`, `where: ${JSON.stringify(p.where || '')}`, `created: ${p.created}`, '---', '', `# ${p.name}`, ''];
  if (p.where) lines.push(`Met: ${p.where}`, '');
  const lc = lastConvo(p);
  if (lc && lc.next) lines.push('## Pick up where you left off', '', lc.next, '');
  if (p.notes) lines.push('## Notes', '', p.notes, '');
  if ((p.convos || []).length) {
    lines.push('## Conversations', '');
    for (const c of p.convos.slice().sort((a, b) => b.date.localeCompare(a.date))) {
      lines.push(`### ${c.date}${c.script && BY_ID[c.script] ? ' \u00b7 ' + BY_ID[c.script].title : ''}`);
      const meta = [c.outcome && OUTCOME[c.outcome], c.reply && REPLY[c.reply] + ' reply', c.loop && (c.loopClosed ? 'loop closed' : 'loop open')].filter(Boolean).join(' \u00b7 ');
      if (meta) lines.push(meta);
      if ((c.styles || []).length) lines.push(c.styles.map(s => '#style/' + s).join(' '));
      if (c.loopText) lines.push(`- Loop: ${c.loopText}`);
      if (c.worked) lines.push(`- Worked: ${c.worked}`);
      if (c.didnt) lines.push(`- Didn\u2019t: ${c.didnt}`);
      if (c.next) lines.push(`- Next time: ${c.next}`);
      lines.push('');
    }
  }
  return lines.join('\n');
}
const safeName = n => (n.replace(/[\\/:*?"<>|#^[\]]+/g, ' ').trim() || 'Person').slice(0, 80);
function exportObsidian() {
  if (!people().length) return toast('Add someone first.');
  const used = {}; const files = [];
  for (const p of people()) { let n = safeName(p.name); if (used[n]) n += ' ' + (++used[n]); else used[n] = 1; files.push([`Frequent Conversations/People/${n}.md`, personMd(p)]); }
  files.push(['Frequent Conversations/README.md', '# Frequent Conversations\n\nExported ' + today() + '. One note per person. Tags and [[links]] work as in Obsidian.\n']);
  download(zip(files), `frequent-conversations-${today()}.zip`, 'application/zip');
  toast(`Exported ${people().length} ${people().length > 1 ? 'people' : 'person'} for Obsidian.`);
}
function saveBackup() { download(new TextEncoder().encode(JSON.stringify(S, null, 1)), `frequent-conversations-backup-${today()}.json`, 'application/json'); toast('Backup saved.'); }
function restoreBackup(f) {
  if (!f) return;
  f.text().then(t => {
    const d = JSON.parse(t); if (typeof d !== 'object' || !d) throw 0;
    // Merge, never wipe: people are combined by id; counts take the larger value.
    const byId = Object.fromEntries(people().map(p => [p.id, p]));
    for (const p of d.people || []) byId[p.id] = byId[p.id] && (byId[p.id].convos || []).length > (p.convos || []).length ? byId[p.id] : p;
    S.people = Object.values(byId);
    for (const k of ['reps', 'best', 'last']) for (const [id, v] of Object.entries(d[k] || {})) S[k][id] = Math.max(S[k][id] || 0, v);
    for (const [id, r] of Object.entries(d.real || {})) { const m = S.real[id] || (S.real[id] = {}); for (const [kk, v] of Object.entries(r)) m[kk] = Math.max(m[kk] || 0, v); }
    S.total = Math.max(S.total, d.total || 0); S.bestTotal = Math.max(S.bestTotal, d.bestTotal || 0);
    save(); render(); toast('Backup restored.');
  }).catch(() => toast('That file isn\u2019t a Frequent Conversations backup.'));
}
function download(bytes, name, type) {
  const a = h('a', { href: URL.createObjectURL(new Blob([bytes], { type })), download: name });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
// Minimal zip writer (stored, no compression).
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)), dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate());
  for (const [name, text] of files) {
    const nb = enc.encode(name), data = enc.encode(text), crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, dt, 2], [12, dd, 2], [14, crc, 4], [18, data.length, 4], [22, data.length, 4], [26, nb.length, 2], [28, 0, 2]].forEach(([o, v, s]) => s === 4 ? lh.setUint32(o, v, true) : lh.setUint16(o, v, true));
    parts.push(new Uint8Array(lh.buffer), nb, data);
    const ch = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, dt, 2], [14, dd, 2], [16, crc, 4], [20, data.length, 4], [24, data.length, 4], [28, nb.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]].forEach(([o, v, s]) => s === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true));
    central.push(new Uint8Array(ch.buffer), nb);
    off += 30 + nb.length + data.length;
  }
  const csize = central.reduce((n, b) => n + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, csize, 4], [16, off, 4], [20, 0, 2]].forEach(([o, v, s]) => s === 4 ? end.setUint32(o, v, true) : end.setUint16(o, v, true));
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)]);
}

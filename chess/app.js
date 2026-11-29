// Frequent Chess: read Chernev's Logical Chess slowly, try one small thing a day,
// and measure the skills it builds. Saved on this device (localStorage). No account.
const KEY = 'frequent-chess-v1';

// The 33 games of Logical Chess: Move by Move, in book order: [white, black, year, opening, moves]
const GAMES = [
  ['von Scheve', 'Teichmann', 1907, 'Giuoco Piano', 17], ['Liubarski', 'Soultanbeieff', 1928, 'Giuoco Piano', 18],
  ['Colle', 'Delvaux', 1929, 'Colle System', 22], ['Blackburne', 'Blanshard', 1891, "King's Gambit Declined", 18],
  ['Ruger', 'Gebhard', 1915, 'Giuoco Piano', 17], ['Zeissl', 'Walthoffen', 1899, 'Ruy Lopez', 18],
  ['Spielmann', 'Wahle', 1926, 'French Defense', 17], ['Przepiorka', 'Prokes', 1929, 'Colle System', 24],
  ['Znosko-Borovsky', 'Mackenzie', 1924, 'Ruy Lopez', 30], ['Tarrasch', 'Eckart', 1889, 'French Defense', 17],
  ['Flohr', 'Pitschak', 1930, 'Colle System', 17], ['Pitschak', 'Flohr', 1934, 'English Opening', 19],
  ['Dobias', 'Podgorny', 1952, 'French Defense', 20], ['Tarrasch', 'Mieses', 1916, 'French Defense', 20],
  ['Alekhine', 'Poindle', 1936, 'Ruy Lopez', 30], ['Tarrasch', 'Kurschner', 1889, "Queen's Gambit Accepted", 22],
  ['Pillsbury', 'Mason', 1895, "Queen's Gambit Declined", 36], ['Noteboom', 'van Doesburgh', 1931, "Queen's Gambit Declined", 29],
  ['Grunfeld', 'Schenkein', 1915, "Queen's Gambit Declined", 23], ['Rubinstein', 'Salwe', 1908, "Queen's Gambit Declined", 38],
  ['Chernev', 'Hahlbohm', 1942, 'Colle System', 24], ['Pillsbury', 'Marco', 1900, "Queen's Gambit Declined", 26],
  ['van Vliet', 'Znosko-Borovsky', 1907, 'Stonewall Attack', 36], ['Capablanca', 'Mattison', 1929, 'Nimzo-Indian Defense', 20],
  ['Janowski', 'Alapin', 1905, "Queen's Gambit Declined", 47], ['Bernstein', 'Mieses', 1904, 'Sicilian Defense', 49],
  ['Chekhover', 'Rudakovsky', 1945, "Queen's Gambit Declined", 39], ['Tarrasch', 'Mieses', 1920, 'Scandinavian Defense', 41],
  ['Marshall', 'Tarrasch', 1905, "Queen's Gambit Declined", 44], ['Capablanca', 'Villegas', 1914, "Queen's Pawn Game", 34],
  ['Havasi', 'Capablanca', 1929, 'Nimzo-Indian Defense', 33], ['Canal', 'Capablanca', 1929, "Queen's Indian Defense", 57],
  ['Rubinstein', 'Maroczy', 1920, "Queen's Gambit Declined", 35]
];
const TOTAL_MOVES = GAMES.reduce((a, g) => a + g[4], 0);

// Skills are tagged with plain, positive names; each has its measures.
const SKILLS = {
  board: { name: 'Board in mind', note: 'Knowing where things are and how squares relate, with or without a picture.' },
  memory: { name: 'Pattern memory', note: 'Recognizing groups of pieces as one familiar unit.' },
  calc: { name: 'Calculation', note: 'Following moves ahead and spotting checks, captures and threats.' },
  predict: { name: 'Prediction', note: 'Finding the move a master would play.' },
  principles: { name: 'Principles', note: 'Knowing why a move is good, in your own words.' }
};
const METRICS = {
  squares: { skill: 'board', name: 'Square colors', unit: 'score' },
  diagonals: { skill: 'board', name: 'Same diagonal', unit: 'score' },
  replay: { skill: 'board', name: 'Replay from memory', unit: '%' },
  recall: { skill: 'memory', name: 'Position recall', unit: '%' },
  snapshot: { skill: 'memory', name: 'King-corner snapshot', unit: '%' },
  knight: { skill: 'calc', name: 'Knight hops', unit: 'score' },
  cct: { skill: 'calc', name: 'Checks, captures, threats', unit: '%' },
  guess: { skill: 'predict', name: 'Guess the move', unit: '%' },
  why: { skill: 'principles', name: 'Say why first', unit: '%' },
  ideas: { skill: 'principles', name: 'Idea recall', unit: '%' }
};
const THEMES = ['Develop', 'Center', 'King safety', 'Open lines', 'Attack', 'Weak squares', 'Pawns', 'Endgame'];

// One small thing to try while reading. Board in mind grows in three levels.
const TRIES = {
  guess: { metric: 'guess', title: 'Guess the move',
    text: () => 'Cover the moves with a card. Before each move in today\'s section, guess it, then slide the card down.',
    of: n => n * 2, ask: 'Moves you guessed' },
  replay: { metric: 'replay',
    title: () => ['Replay on a board', 'Say it, then move it', 'Replay with no board'][lvl('replay') - 1],
    text: () => [
      'After reading, set up the position from the start of today\'s section and replay the moves without looking at the book.',
      'After reading, replay the moves with your hands off the board. Say each move aloud first, then make it.',
      'After reading, close the book and say today\'s moves aloud in order, naming the square each piece lands on. Then check.'
    ][lvl('replay') - 1],
    of: n => n * 2, ask: 'Moves you got right before you had to look' },
  why: { metric: 'why', title: 'Say why first',
    text: () => 'Before you read Chernev\'s note on a move, say one reason for it: develop, center, king safety, attack or defend.',
    of: n => n * 2, ask: 'Reasons that matched his' },
  cct: { metric: 'cct', title: 'Checks, captures, threats',
    text: () => 'At the last move of today\'s section, stop. Name every check, capture and threat for the side to move before you read on.',
    of: () => 1, ask: 'Was the move that was played on your list?', yesno: true },
  snapshot: { metric: 'snapshot', title: 'King-corner snapshot',
    text: () => 'At the end of today\'s section, look at the board for 30 seconds. Look away and name each piece near both kings, with its square.',
    of: () => 6, ask: 'Pieces you named right' }
};

// Small drills done in the app, measured the same way every time.
const DRILLS = { squares: 'Square colors', diagonals: 'Same diagonal', knight: 'Knight hops', recall: 'Position recall' };
const DRILL_SECS = 45;

// Typical structures for the recall drill (meaningful positions build chunks; random ones do not).
const PATTERNS = [
  ['Castled king', 'Kg1 Rf1 Pf2 Pg2 Ph2 Nf3'], ['Fianchetto', 'Kg1 Rf1 Pf2 Pg3 Ph2 Bg2'],
  ['Black castled', 'kg8 rf8 pf7 pg7 ph7 nf6'], ['Italian start', 'Pe4 Nf3 Bc4 pe5 nc6 bc5'],
  ['Colle setup', 'Pd4 Pe3 Pc3 Bd3 Nf3 Nd2 Kg1 Rf1'], ['Stonewall', 'Pd4 Pe3 Pf4 Pc3 Bd3 Ne5'],
  ['French chain', 'Pe5 Pd4 Pc3 pe6 pd5 pc5 pf7'], ['Queen\'s Gambit center', 'Pd4 Pc4 Nc3 Bg5 pd5 pe6 nf6 be7'],
  ['Smothered mate', 'kh8 rg8 pg7 ph7 Nf7'], ['Back-rank mate', 'kg8 pf7 pg7 ph7 Re8'],
  ['Bishop-sacrifice setup', 'Bd3 Nf3 Qd1 Pe5 kg8 ph7 pg7 pf7 be7'], ['Isolated pawn', 'Pd4 Nc3 Nf3 Bd3 pe6 nf6 bb7'],
  ['Doubled rooks', 'Rd1 Rd2 Kg1 Pf2 Pg2 Ph2'], ['Knight outpost', 'Nd5 Pe4 Pc4 pd6 pe5 pa7']
];
const BOX_DAYS = [1, 3, 7, 16, 35];

const DEF = { pace: 6, game: 1, move: 1, days: {}, logs: [], ideas: [], levels: { replay: 1, recall: 1 }, view: 'today' };
let S = load();
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)) || {}; return Object.assign({}, DEF, s, { levels: Object.assign({}, DEF.levels, s.levels) }); } catch { return structuredClone(DEF); } }
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

const $ = s => document.querySelector(s);
const iso = d => { const z = new Date(d); z.setMinutes(z.getMinutes() - z.getTimezoneOffset()); return z.toISOString().slice(0, 10); };
const today = () => iso(new Date());
const addDays = (d, n) => iso(new Date(new Date(d + 'T12:00').getTime() + n * 864e5));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const pad2 = n => String(n).padStart(2, '0');
const gameName = n => { const g = GAMES[n - 1]; return `${g[0]} – ${g[1]}, ${g[2]}`; };
const lvl = k => S.levels[k] || 1;

// ---------- the day ----------
function day() {
  const t = today();
  if (!S.days[t]) {
    const g = GAMES[S.game - 1];
    const from = S.move, to = Math.min(g[4], from + S.pace - 1);
    S.days[t] = { game: S.game, from, to, tryId: chooseTry(), drill: chooseDrill(), tried: false, idea: false, drilled: false, reviewed: false, done: false };
    save();
  }
  return S.days[t];
}
function lastUse(metric) { for (let i = S.logs.length - 1; i >= 0; i--) if (S.logs[i].m === metric) return S.logs[i].d; return ''; }
function leastRecent(ids, metricOf) { return ids.slice().sort((a, b) => (lastUse(metricOf(a)) || '0').localeCompare(lastUse(metricOf(b)) || '0'))[0]; }
function chooseTry() { return leastRecent(Object.keys(TRIES), k => TRIES[k].metric); }
function chooseDrill() { return leastRecent(Object.keys(DRILLS), k => k); }

function log(m, val, max) {
  S.logs.push({ d: today(), m, v: val, x: max, g: day().game });
  // Raise a level after two of the last three results land at 90% or better.
  if (m === 'replay' || m === 'recall') {
    S.logs[S.logs.length - 1].lv = lvl(m);
    const r = S.logs.filter(l => l.m === m && l.lv === lvl(m)).slice(-3).filter(l => l.v / l.x >= 0.9).length;
    if (r >= 2 && lvl(m) < 3) S.levels[m] = lvl(m) + 1;
  }
  save();
}
const pct = l => l.x ? Math.round(100 * l.v / l.x) : 0;
const valOf = l => METRICS[l.m].unit === '%' ? pct(l) : l.v;

function dueIdeas() { const t = today(); return S.ideas.filter(i => i.due <= t && i.d < t).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3); }

// ---------- rendering ----------
function render() {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.view === S.view));
  $('#main').innerHTML = S.view === 'progress' ? progressView() : S.view === 'ideas' ? ideasView() : todayView();
  if (S.view === 'today' && drill) drawDrill();
}

function todayView() {
  if (S.game > GAMES.length) return `<section class="card ok"><p class="k">Finished</p><h1>All 33 games read.</h1><p class="hint">Start the book again from the menu to go round with harder levels, or keep reviewing your ideas.</p></section>` + reviewCard() + drillCard();
  const D = day(), g = GAMES[D.game - 1];
  const n = D.to - D.from + 1;
  const read = GAMES.slice(0, D.game - 1).reduce((a, x) => a + x[4], 0) + D.from - 1;
  let h = `<section class="card"><p class="k">Game ${D.game} of 33 · ${esc(g[3])}</p>
    <h1>${esc(gameName(D.game))}</h1>
    <p class="big">Moves ${D.from}–${D.to}<span class="of"> of ${g[4]}</span></p>
    <div class="bar"><i style="width:${(100 * read / TOTAL_MOVES).toFixed(1)}%"></i></div>
    <p class="hint">Read just these ${n} moves today${D.to === g[4] ? ', to the end of the game' : ''}.</p></section>`;
  if (D.done) {
    h += `<section class="card ok"><p class="k">Done for today</p><h1>${esc(nextText())}</h1><p class="hint">Slow is the point. Come back tomorrow.</p></section>`;
    h += reviewCard() + (D.drilled && !drill ? `<section class="card"><button class="go ghost" data-act="again">One more drill</button></section>` : drillCard());
    return h;
  }
  h += tryCard(D, n) + ideaCard(D) + drillCard() + reviewCard();
  h += `<section class="card"><div class="field"><label for="stop">I read to move</label>
    <div class="step"><button data-act="stop-" aria-label="One less">−</button><input id="stop" inputmode="numeric" value="${D.to}"><button data-act="stop+" aria-label="One more">+</button></div></div>
    <button class="go" data-act="finish">Finish today</button></section>`;
  return h;
}
function nextText() {
  if (S.game > GAMES.length) return 'You finished the book.';
  const g = GAMES[S.game - 1], to = Math.min(g[4], S.move + S.pace - 1);
  return `Tomorrow: Game ${S.game}, moves ${S.move}–${to}.`;
}

function tryCard(D, n) {
  const T = TRIES[D.tryId], m = METRICS[T.metric];
  const title = typeof T.title === 'function' ? T.title() : T.title;
  if (D.tried) { const l = S.logs.filter(x => x.m === T.metric && x.d === today()).pop(); return `<section class="card done"><p class="k">${esc(SKILLS[m.skill].name)}</p><h2>✓ ${esc(title)}</h2><p class="hint">${l ? (T.yesno ? (l.v ? 'Spotted it.' : 'Not this time.') : `${l.v} of ${l.x}`) : 'Skipped'}</p></section>`; }
  const of = T.of(n);
  return `<section class="card"><p class="k">Try today · ${esc(SKILLS[m.skill].name)}</p><h2>${esc(title)}</h2><p>${esc(T.text())}</p>
    ${T.yesno ? `<p class="hint">${esc(T.ask)}</p><div class="row"><button class="go ghost" data-try="0">No</button><button class="go" data-try="1">Yes</button></div>` :
    `<div class="field"><label>${esc(T.ask)}</label><div class="step"><button data-act="t-" aria-label="One less">−</button><input id="tv" inputmode="numeric" value="0"><span class="of">of</span><input id="tx" inputmode="numeric" value="${of}"><button data-act="t+" aria-label="One more">+</button></div></div>
    <button class="go" data-try="n">Save</button>`}
    <button class="why" data-act="skiptry">Skip today</button></section>`;
}

function ideaCard(D) {
  if (D.idea) return `<section class="card done"><p class="k">Principles</p><h2>✓ Idea saved</h2><p class="hint">It comes back for review tomorrow.</p></section>`;
  return `<section class="card"><p class="k">One idea · in your own words</p>
    <textarea id="idea" rows="3" placeholder="What did today's moves teach you?"></textarea>
    <div class="chips" id="themes">${THEMES.map(t => `<button data-theme="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <button class="go" data-act="idea">Save idea</button></section>`;
}

function reviewCard() {
  const due = dueIdeas();
  if (!due.length) return '';
  const i = due[0];
  return `<section class="card"><p class="k">Review · ${due.length} due</p>
    <h2>Game ${i.game}, move ${i.move}${i.theme ? ` · ${esc(i.theme)}` : ''}</h2>
    <p class="hint">${esc(gameName(i.game))}. What was the idea? Say it first, then show it.</p>
    <div id="rev" hidden><p class="quote">${esc(i.text)}</p><div class="row"><button class="go ghost" data-rev="0" data-id="${i.id}">Not yet</button><button class="go" data-rev="1" data-id="${i.id}">Had it</button></div></div>
    <button class="go ghost" data-act="show" id="showB">Show my idea</button></section>`;
}

// ---------- drills ----------
let drill = null; // running drill state
function drillCard() {
  const D = S.game > GAMES.length ? { drill: chooseDrill() } : day();
  if (D.drilled && !drill) return `<section class="card done"><p class="k">Drill</p><h2>✓ ${esc(DRILLS[D.drill])}</h2></section>`;
  const id = drill ? drill.id : D.drill, sk = SKILLS[METRICS[id].skill].name;
  const what = { squares: 'Tap whether each square is light or dark.', diagonals: 'Are the two squares on one diagonal?', knight: 'Fewest knight moves from the first square to the second.', recall: `Study the position for ${recallSecs()} seconds, then rebuild it.` }[id];
  return `<section class="card" id="drillCard"><p class="k">Drill · ${esc(sk)}</p><h2>${esc(DRILLS[id])}</h2><p class="hint">${esc(what)}${id === 'recall' ? '' : ` ${DRILL_SECS} seconds.`}</p>
    <div id="drillBox">${drill ? '' : `<button class="go" data-act="drill" data-id="${id}">Start</button>`}</div></section>`;
}
const FILES = 'abcdefgh';
const sq = (f, r) => FILES[f] + (r + 1);
const parseSq = s => [FILES.indexOf(s[0]), +s[1] - 1];
const isLight = (f, r) => (f + r) % 2 === 1;
function knightDist(a, b) {
  const [fa, ra] = parseSq(a), seen = { [a]: 0 }, q = [[fa, ra]];
  while (q.length) { const [f, r] = q.shift(), d = seen[sq(f, r)]; if (sq(f, r) === b) return d;
    for (const [x, y] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) { const nf = f + x, nr = r + y; if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue; const k = sq(nf, nr); if (!(k in seen)) { seen[k] = d + 1; q.push([nf, nr]); } } }
  return 9;
}
const rnd8 = () => Math.floor(Math.random() * 8);
function newQ(id) {
  if (id === 'squares') { const f = rnd8(), r = rnd8(); return { q: sq(f, r), a: isLight(f, r) ? 'Light' : 'Dark', opts: ['Light', 'Dark'] }; }
  if (id === 'diagonals') {
    const f = rnd8(), r = rnd8(); let f2, r2;
    if (Math.random() < 0.5) { do { const k = 1 + Math.floor(Math.random() * 7), sx = pick([1, -1]), sy = pick([1, -1]); f2 = f + k * sx; r2 = r + k * sy; } while (f2 < 0 || f2 > 7 || r2 < 0 || r2 > 7); }
    else { do { f2 = rnd8(); r2 = rnd8(); } while (Math.abs(f2 - f) === Math.abs(r2 - r)); }
    return { q: `${sq(f, r)} · ${sq(f2, r2)}`, a: Math.abs(f2 - f) === Math.abs(r2 - r) ? 'Yes' : 'No', opts: ['No', 'Yes'] };
  }
  let a, b, d; do { a = sq(rnd8(), rnd8()); b = sq(rnd8(), rnd8()); d = knightDist(a, b); } while (d < 1 || d > 4);
  return { q: `${a} → ${b}`, a: String(d), opts: ['1', '2', '3', '4'] };
}
function startDrill(id) {
  if (drill) clearInterval(drill.timer);
  if (id === 'recall') { drill = { id, round: 0, rounds: 3, right: 0, total: 0, phase: 'show' }; nextRecall(); }
  else { drill = { id, right: 0, wrong: 0, end: Date.now() + DRILL_SECS * 1000, cur: newQ(id) }; drill.timer = setInterval(tick, 250); }
  render();
}
function tick() { if (!drill || drill.id === 'recall') return; const left = Math.ceil((drill.end - Date.now()) / 1000); if (left <= 0) return endDrill(); const t = $('#dTime'); if (t) t.textContent = left; }
function drawDrill() {
  const box = $('#drillBox'); if (!box || !drill) return;
  if (drill.id === 'recall') return drawRecall(box);
  const c = drill.cur;
  box.innerHTML = `<div class="drill"><div class="dtop"><span id="dTime">${Math.ceil((drill.end - Date.now()) / 1000)}</span><span>${drill.right} right${drill.wrong ? ` · ${drill.wrong} wrong` : ''}</span></div>
    <p class="dq">${esc(c.q)}</p><div class="opts">${c.opts.map(o => `<button data-ans="${o}">${o}</button>`).join('')}</div></div>`;
}
function answer(o) {
  if (!drill) return;
  const ok = o === drill.cur.a;
  if (ok) drill.right++; else drill.wrong++;
  drill.cur = newQ(drill.id); drawDrill();
  const box = $('.drill'); if (box) { box.classList.remove('flash-ok', 'flash-bad'); void box.offsetWidth; box.classList.add(ok ? 'flash-ok' : 'flash-bad'); }
}
function endDrill() {
  if (!drill) return;
  clearInterval(drill.timer);
  const id = drill.id; let msg;
  if (id === 'recall') { log('recall', drill.right, drill.total); msg = `${Math.round(100 * drill.right / Math.max(1, drill.total))}% of pieces placed right.`; }
  else { const score = Math.max(0, drill.right - drill.wrong); log(id, score, 0); msg = `Score ${score} (${drill.right} right, ${drill.wrong} wrong).`; }
  if (S.game <= GAMES.length) { day().drilled = true; }
  drill = null; save(); render();
  toast(msg + ' ' + bestNote(id));
}
function bestNote(m) { const ls = S.logs.filter(l => l.m === m); if (ls.length < 2) return ''; const last = valOf(ls[ls.length - 1]); return last >= Math.max(...ls.slice(0, -1).map(valOf)) ? 'Your best yet.' : ''; }

// Position recall: show, hide, rebuild
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const recallSecs = () => [10, 8, 6][lvl('recall') - 1];
function parsePos(s) { const o = {}; s.split(' ').forEach(t => { o[t.slice(1)] = t[0]; }); return o; }
function nextRecall() {
  const L = lvl('recall');
  let names = [], pos = {};
  const pool = L === 1 ? PATTERNS.filter(p => p[1].split(' ').length <= 6) : PATTERNS;
  const first = pick(pool); names.push(first[0]); pos = parsePos(first[1]);
  if (L === 3) { // two patterns that fit together without clashing
    for (let t = 0; t < 30; t++) { const p = pick(PATTERNS), o = parsePos(p[1]); const clash = Object.keys(o).some(k => pos[k]) || (Object.values(o).includes('K') && Object.values(pos).includes('K')) || (Object.values(o).includes('k') && Object.values(pos).includes('k')); if (!clash && p[0] !== first[0]) { Object.assign(pos, o); names.push(p[0]); break; } }
  }
  Object.assign(drill, { pos, names, guess: {}, phase: 'show', sel: 'P', until: Date.now() + recallSecs() * 1000 });
  clearInterval(drill.timer);
  drill.timer = setInterval(() => { if (!drill || drill.phase !== 'show') return; const left = Math.ceil((drill.until - Date.now()) / 1000); const t = $('#dTime'); if (left <= 0) { drill.phase = 'build'; drawDrill(); } else if (t) t.textContent = left; }, 200);
}
function boardHTML(pos, clickable, marks) {
  let h = '<div class="board">';
  for (let r = 7; r >= 0; r--) for (let f = 0; f < 8; f++) {
    const s = sq(f, r), p = pos[s], m = marks ? marks[s] : '';
    h += `<${clickable ? 'button' : 'div'} class="sq ${isLight(f, r) ? 'l' : 'd'} ${m || ''}" ${clickable ? `data-sq="${s}" aria-label="${s}"` : ''}>${p ? `<span class="pc ${p === p.toUpperCase() ? 'w' : 'b'}">${GLYPH[p.toLowerCase()]}\uFE0E</span>` : ''}${f === 0 ? `<i class="rk">${r + 1}</i>` : ''}${r === 0 ? `<i class="fl">${FILES[f]}</i>` : ''}</${clickable ? 'button' : 'div'}>`;
  }
  return h + '</div>';
}
function drawRecall(box) {
  const d = drill;
  if (d.phase === 'show') { box.innerHTML = `<div class="dtop"><span id="dTime">${Math.ceil((d.until - Date.now()) / 1000)}</span><span>Round ${d.round + 1} of ${d.rounds}</span></div>${boardHTML(d.pos)}<button class="go ghost" data-act="ready">I have it</button>`; return; }
  if (d.phase === 'build') {
    const pal = 'KQRBNPkqrbnp'.split('').map(p => `<button class="pal ${d.sel === p ? 'on' : ''}" data-pal="${p}"><span class="pc ${p === p.toUpperCase() ? 'w' : 'b'}">${GLYPH[p.toLowerCase()]}\uFE0E</span></button>`).join('');
    box.innerHTML = `<div class="dtop"><span>Rebuild it</span><span>Round ${d.round + 1} of ${d.rounds}</span></div>${boardHTML(d.guess, true)}<div class="palette">${pal}<button class="pal ${d.sel === 'x' ? 'on' : ''}" data-pal="x" aria-label="Erase">⌫</button></div><button class="go" data-act="check">Check</button>`;
    return;
  }
  // result
  const marks = {}; let right = 0;
  for (const s of new Set([...Object.keys(d.pos), ...Object.keys(d.guess)])) { if (d.pos[s] && d.guess[s] === d.pos[s]) { marks[s] = 'ok'; right++; } else marks[s] = d.pos[s] ? 'miss' : 'extra'; }
  box.innerHTML = `<div class="dtop"><span>${esc(d.names.join(' + '))}</span><span>${d.lastScore}</span></div>${boardHTML(d.pos, false, marks)}<p class="hint">Green: right. Red: missed or wrong.</p><button class="go" data-act="nextround">${d.round + 1 < d.rounds ? 'Next round' : 'Finish'}</button>`;
}
function checkRecall() {
  const d = drill, n = Object.keys(d.pos).length; let right = 0, extra = 0;
  for (const s in d.guess) { if (d.pos[s] === d.guess[s]) right++; else extra++; }
  const got = Math.max(0, right - extra);
  d.right += got; d.total += n; d.lastScore = `${got} of ${n}`; d.phase = 'result'; drawDrill();
}

// ---------- progress ----------
function spark(ls) {
  const vs = ls.slice(-20).map(valOf), mx = Math.max(1, ...vs);
  return `<div class="spark">${vs.map(v => `<i style="height:${Math.max(6, 100 * v / mx)}%"></i>`).join('')}</div>`;
}
function trend(ls) {
  if (!ls.length) return '';
  const k = Math.min(5, Math.ceil(ls.length / 2)), avg = a => Math.round(a.reduce((s, l) => s + valOf(l), 0) / a.length);
  const a = avg(ls.slice(0, k)), b = avg(ls.slice(-k)), u = METRICS[ls[0].m].unit === '%' ? '%' : '';
  return ls.length < 4 ? `${valOf(ls[ls.length - 1])}${u} · ${ls.length} so far` : `${a}${u} → ${b}${u}`;
}
function progressView() {
  const D = S.days, days = Object.keys(D).filter(k => D[k].done).length;
  const moves = GAMES.slice(0, Math.min(S.game, 34) - 1).reduce((a, g) => a + g[4], 0) + (S.game <= 33 ? S.move - 1 : 0);
  let h = `<section class="card"><p class="k">The book</p><div class="stats"><div><b>${Math.min(S.game, 34) - 1}</b><small>games done</small></div><div><b>${moves}</b><small>moves read</small></div><div><b>${days}</b><small>days</small></div><div><b>${S.ideas.length}</b><small>ideas</small></div></div>
    <div class="bar"><i style="width:${(100 * moves / TOTAL_MOVES).toFixed(1)}%"></i></div><p class="hint">First results → latest, averaged over up to five sessions.</p></section>`;
  for (const k in SKILLS) {
    const ms = Object.keys(METRICS).filter(m => METRICS[m].skill === k);
    h += `<section class="card"><p class="k">${esc(SKILLS[k].name)}</p><p class="hint top0">${esc(SKILLS[k].note)}</p>`;
    for (const m of ms) {
      const ls = S.logs.filter(l => l.m === m);
      const lv = (m === 'replay' || m === 'recall') ? ` <span class="lv">Level ${lvl(m)}</span>` : '';
      h += `<div class="metric"><div><b>${esc(METRICS[m].name)}</b>${lv}<small>${ls.length ? trend(ls) : 'Not tried yet'}</small></div>${ls.length > 1 ? spark(ls) : ''}</div>`;
    }
    h += '</section>';
  }
  const counts = {}; S.ideas.forEach(i => { if (i.theme) counts[i.theme] = (counts[i.theme] || 0) + 1; });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (top.length) h += `<section class="card"><p class="k">Themes that keep coming up</p>${top.map(([t, c]) => `<div class="theme"><span>${esc(t)}</span><b>${c}</b></div>`).join('')}</section>`;
  h += `<section class="card"><p class="k">Obsidian</p><p class="hint top0">Save your games, ideas, skills and scores as linked notes. Unzip into your vault and open the graph.</p><button class="go" data-act="export">Save notes for Obsidian</button></section>`;
  return h;
}

function ideasView() {
  if (!S.ideas.length) return `<section class="card"><p class="k">Ideas</p><p class="hint">Your ideas from each day's reading collect here, grouped by game.</p></section>`;
  const by = {}; S.ideas.forEach(i => (by[i.game] = by[i.game] || []).push(i));
  return Object.keys(by).sort((a, b) => b - a).map(g => `<section class="card"><p class="k">Game ${g} · ${esc(GAMES[g - 1][3])}</p><h2>${esc(gameName(+g))}</h2>
    ${by[g].map(i => `<div class="idea"><p>${esc(i.text)}</p><small>Move ${i.move}${i.theme ? ' · ' + esc(i.theme) : ''} · next review ${i.due}</small><button class="why" data-del="${i.id}">Delete</button></div>`).join('')}</section>`).join('');
}

// ---------- Obsidian export (zip of Markdown notes) ----------
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text), c = crc32(d);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    parts.push(new Uint8Array(h.buffer), n, d);
    const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, n.length, true); e.setUint32(42, off, true);
    central.push(new Uint8Array(e.buffer), n);
    off += 30 + n.length + d.length;
  }
  const size = central.reduce((a, b) => a + b.length, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}
const gameNote = n => `Game ${pad2(n)} ${GAMES[n - 1][0]} – ${GAMES[n - 1][1]} ${GAMES[n - 1][2]}`;
const fm = o => '---\n' + Object.entries(o).map(([k, v]) => `${k}: ${Array.isArray(v) ? '[' + v.map(x => JSON.stringify(x)).join(', ') + ']' : JSON.stringify(v)}`).join('\n') + '\n---\n\n';
function exportNotes() {
  const F = [], R = 'Frequent/', C = R + 'Chess/';
  F.push([R + 'README.md', fm({ type: 'readme' }) + '# Frequent graph\n\nEach Frequent app writes notes here in the same shape so they join into one graph.\n\n- `Skills/` holds one note per skill, shared by every app. Apps add their own section with measures.\n- Each app has its own folder (`Chess/`) with its sessions, ideas and sources.\n- Every note has a `type`, `app` and `date` in its properties, and links to the skills it builds.\n- Measures are stored as `metric`, `value`, `max` and `unit` so a later app can chart them across apps.\n\nExport again any time; the files are rewritten with the latest data.\n']);
  F.push([C + 'Frequent Chess.md', fm({ type: 'app', app: 'Frequent Chess', book: 'Logical Chess: Move by Move', author: 'Irving Chernev' }) +
    `# Frequent Chess\n\nReading [[Logical Chess - Move by Move]] slowly, a few moves a day.\n\n## Skills\n${Object.values(SKILLS).map(s => `- [[${s.name}]]`).join('\n')}\n\n## Games\n${GAMES.map((g, i) => i + 1 < S.game || (i + 1 === S.game && S.move > 1) ? `- [[${gameNote(i + 1)}]]` : '').filter(Boolean).join('\n') || '- None yet'}\n`]);
  F.push([C + 'Logical Chess - Move by Move.md', fm({ type: 'source', app: 'Frequent Chess', author: 'Irving Chernev', year: 1957 }) + '# Logical Chess: Move by Move\n\nIrving Chernev explains every move of 33 master games.\n\nPart of [[Frequent Chess]].\n']);
  for (const k in SKILLS) {
    const s = SKILLS[k], ms = Object.keys(METRICS).filter(m => METRICS[m].skill === k);
    let t = fm({ type: 'skill', apps: ['Frequent Chess'] }) + `# ${s.name}\n\n${s.note}\n\n## Chess\nBuilt in [[Frequent Chess]].\n\n| Measure | Sessions | First | Latest | Best |\n|---|---|---|---|---|\n`;
    for (const m of ms) { const ls = S.logs.filter(l => l.m === m), u = METRICS[m].unit === '%' ? '%' : ''; t += ls.length ? `| ${METRICS[m].name} | ${ls.length} | ${valOf(ls[0])}${u} | ${valOf(ls[ls.length - 1])}${u} | ${Math.max(...ls.map(valOf))}${u} |\n` : `| ${METRICS[m].name} | 0 | | | |\n`; }
    F.push([R + 'Skills/' + s.name + '.md', t]);
  }
  const gamesSeen = new Set([...S.ideas.map(i => i.game), ...Object.values(S.days).map(d => d.game)]);
  for (const n of gamesSeen) {
    const g = GAMES[n - 1], ideas = S.ideas.filter(i => i.game === n);
    F.push([C + 'Games/' + gameNote(n) + '.md', fm({ type: 'game', app: 'Frequent Chess', game: n, white: g[0], black: g[1], year: g[2], opening: g[3], moves: g[4] }) +
      `# Game ${n}: ${g[0]} – ${g[1]}, ${g[2]}\n\n${g[3]} · ${g[4]} moves · [[Logical Chess - Move by Move]]\n\n## Ideas\n${ideas.map(i => `- [[${ideaNote(i)}]]`).join('\n') || '- None yet'}\n`]);
  }
  for (const i of S.ideas) F.push([C + 'Ideas/' + ideaNote(i) + '.md', fm({ type: 'idea', app: 'Frequent Chess', date: i.d, game: i.game, move: i.move, theme: i.theme || '', skill: 'Principles', box: i.box + 1 }) +
    `${i.text}\n\n[[${gameNote(i.game)}]] · move ${i.move} · [[Principles]]${i.theme ? ` · [[${i.theme}]]` : ''}\n`]);
  for (const t of new Set(S.ideas.map(i => i.theme).filter(Boolean))) F.push([C + 'Themes/' + t + '.md', fm({ type: 'theme', app: 'Frequent Chess' }) + `# ${t}\n\nA chess theme in [[Frequent Chess]].\n\n${S.ideas.filter(i => i.theme === t).map(i => `- [[${ideaNote(i)}]]`).join('\n')}\n`]);
  const dates = [...new Set(S.logs.map(l => l.d))];
  for (const d of dates) {
    const ls = S.logs.filter(l => l.d === d), D = S.days[d];
    F.push([C + 'Days/' + d + '.md', fm({ type: 'session', app: 'Frequent Chess', date: d, game: D ? D.game : '', from: D ? D.from : '', to: D ? D.to : '', measures: ls.map(l => `${l.m}=${l.v}/${l.x || '-'}`) }) +
      `# Chess · ${d}\n\n${D ? `[[${gameNote(D.game)}]], moves ${D.from}–${D.to}\n\n` : ''}| Measure | Skill | Result |\n|---|---|---|\n${ls.map(l => `| ${METRICS[l.m].name} | [[${SKILLS[METRICS[l.m].skill].name}]] | ${METRICS[l.m].unit === '%' ? `${l.v} of ${l.x} (${pct(l)}%)` : `score ${l.v}`} |`).join('\n')}\n`]);
  }
  const u = URL.createObjectURL(zip(F)), a = document.createElement('a');
  a.href = u; a.download = `frequent-chess-notes-${today()}.zip`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  toast(`${F.length} notes saved.`);
}
const ideaNote = i => `${i.d} G${pad2(i.game)} m${i.move} ${i.id.slice(-3)}`;

// ---------- events ----------
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => el.hidden = true, 3200); }
function num(id) { return Math.max(0, parseInt($(id).value, 10) || 0); }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) { if (!e.target.closest('#menu')) $('#menu').hidden = true; return; }
  if (b.id === 'menuB') { $('#menu').hidden = !$('#menu').hidden; return; }
  if (b.closest('#menu')) $('#menu').hidden = true;
  const D = S.view === 'today' && S.game <= GAMES.length ? day() : null;
  if (b.dataset.view) { S.view = b.dataset.view; save(); render(); return; }
  if (b.dataset.ans) return answer(b.dataset.ans);
  if (b.dataset.sq && drill) { const s = b.dataset.sq; if (drill.sel === 'x') delete drill.guess[s]; else if (drill.guess[s] === drill.sel) delete drill.guess[s]; else drill.guess[s] = drill.sel; return drawDrill(); }
  if (b.dataset.pal && drill) { drill.sel = b.dataset.pal; return drawDrill(); }
  if (b.dataset.theme) { b.parentNode.querySelectorAll('button').forEach(x => x !== b && x.classList.remove('on')); b.classList.toggle('on'); return; }
  if (b.dataset.try !== undefined) {
    const T = TRIES[D.tryId];
    if (b.dataset.try === 'n') { const x = Math.max(1, num('#tx')); log(T.metric, Math.min(num('#tv'), x), x); }
    else log(T.metric, +b.dataset.try, 1);
    D.tried = true; save(); render(); return;
  }
  if (b.dataset.rev !== undefined) {
    const i = S.ideas.find(x => x.id === b.dataset.id); if (!i) return;
    const ok = b.dataset.rev === '1'; i.box = ok ? Math.min(BOX_DAYS.length - 1, i.box + 1) : 0; i.due = addDays(today(), BOX_DAYS[i.box]);
    log('ideas', ok ? 1 : 0, 1); render(); return;
  }
  if (b.dataset.del) { S.ideas = S.ideas.filter(x => x.id !== b.dataset.del); save(); render(); return; }
  const a = b.dataset.act; if (!a) return;
  if (a === 't-' || a === 't+') { const el = $('#tv'); el.value = Math.max(0, Math.min(num('#tx'), num('#tv') + (a === 't+' ? 1 : -1))); }
  else if (a === 'stop-' || a === 'stop+') { const g = GAMES[D.game - 1]; $('#stop').value = Math.max(D.from, Math.min(g[4], num('#stop') + (a === 'stop+' ? 1 : -1))); }
  else if (a === 'skiptry') { D.tried = true; save(); render(); }
  else if (a === 'idea') {
    const t = $('#idea').value.trim(); if (!t) { $('#idea').focus(); return; }
    const th = document.querySelector('#themes .on');
    S.ideas.push({ id: Date.now().toString(36), d: today(), game: D.game, move: D.to, text: t, theme: th ? th.dataset.theme : '', box: 0, due: addDays(today(), 1) });
    D.idea = true; save(); render();
  }
  else if (a === 'show') { $('#rev').hidden = false; b.hidden = true; }
  else if (a === 'drill') startDrill(b.dataset.id);
  else if (a === 'again') startDrill(chooseDrill());
  else if (a === 'ready') { drill.phase = 'build'; drawDrill(); }
  else if (a === 'check') checkRecall();
  else if (a === 'nextround') { drill.round++; if (drill.round >= drill.rounds) endDrill(); else { nextRecall(); drawDrill(); } }
  else if (a === 'finish') {
    const g = GAMES[D.game - 1], stop = Math.max(D.from, Math.min(g[4], num('#stop')));
    D.to = stop; D.done = true;
    if (stop >= g[4]) { S.game = D.game + 1; S.move = 1; } else { S.game = D.game; S.move = stop + 1; }
    save(); render(); window.scrollTo(0, 0);
  }
  else if (a === 'pace') openPace();
  else if (a === 'jump') openJump();
  else if (a === 'export') exportNotes();
  else if (a === 'backup') { const u = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); const l = document.createElement('a'); l.href = u; l.download = `frequent-chess-${today()}.json`; l.click(); }
  else if (a === 'reset') openConfirm('Start over?', 'This clears your games, ideas and scores on this device.', () => { localStorage.removeItem(KEY); S = load(); render(); });
});

function dialog(html, onOk) {
  const f = $('#dlgF'); f.innerHTML = html + `<div class="btns"><button class="go ghost" value="cancel">Cancel</button><button class="go" value="ok" id="dlgOk">OK</button></div>`;
  const d = $('#dlg'); d.showModal();
  d.onclose = () => { if (d.returnValue === 'ok') onOk(f); };
}
function openConfirm(t, msg, fn) { dialog(`<h3>${esc(t)}</h3><p class="hint">${esc(msg)}</p>`, fn); }
function openPace() {
  dialog(`<h3>Moves a day</h3><div class="field"><label for="pv">Fewer moves, more attention to each</label><input id="pv" inputmode="numeric" value="${S.pace}"></div>`, f => {
    S.pace = Math.max(1, Math.min(20, parseInt(f.querySelector('#pv').value, 10) || 6));
    const D = S.days[today()]; if (D && !D.done) { D.to = Math.min(GAMES[D.game - 1][4], D.from + S.pace - 1); }
    save(); render();
  });
}
function openJump() {
  dialog(`<h3>Where are you in the book?</h3><div class="row"><div class="field"><label for="jg">Game</label><input id="jg" inputmode="numeric" value="${Math.min(S.game, 33)}"></div><div class="field"><label for="jm">Next move</label><input id="jm" inputmode="numeric" value="${S.move}"></div></div>`, f => {
    const g = Math.max(1, Math.min(33, parseInt(f.querySelector('#jg').value, 10) || 1));
    S.game = g; S.move = Math.max(1, Math.min(GAMES[g - 1][4], parseInt(f.querySelector('#jm').value, 10) || 1));
    const D = S.days[today()]; if (D && !D.done) delete S.days[today()];
    save(); render();
  });
}
$('#restore').addEventListener('change', async e => { try { S = Object.assign({}, DEF, JSON.parse(await e.target.files[0].text())); save(); render(); toast('Restored.'); } catch { toast('That file could not be read.'); } });

render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

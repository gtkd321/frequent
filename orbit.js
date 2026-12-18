// Frequent Orbit. © 2026 Daniel Ilias Houlis. All rights reserved. Frequent is a trademark of Daniel Ilias Houlis.
// The shared insight channel for every Frequent app. All apps live on one site, so they share this
// browser's storage: an app sends a short insight here, and Frequent Notes (the second brain at the
// center) brings it into its inbox. No server, no account. Nothing leaves the device.
// Storage: localStorage "fq-orbit", a list capped at 400 insights. Apps only add; Notes only reads.
(function () {
  'use strict';
  const K = 'fq-orbit', MAX = 400;
  const APPS = {
    notes: 'Notes', stuff: 'Stuff', workouts: 'Workouts', cooking: 'Cooking', routine: 'Routine',
    greek: 'Greekquent', 'greek-teacher': 'Teacher', chess: 'Chess', conversations: 'Conversations',
    skills: 'Skills', studio: 'Studio', clear: 'Clear Quest', clean: 'Clean', home: 'Home',
    family: 'Family', python: 'Python', testing: 'Testing', chant: 'Chant', hymnography: 'Hymnography'
  };
  const read = () => { try { const a = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const write = a => { try { localStorage.setItem(K, JSON.stringify(a.slice(-MAX))); return true; } catch (e) { return false; } };
  let bc = null; try { bc = new BroadcastChannel('fq-orbit'); } catch (e) { /* older browsers: the storage event still works */ }

  // send('stuff', 'Spirulina biomass has no use yet', { tags: ['loop'], key: 'orphan:biomass' })
  // A key makes the insight one-time: the same app and key are never sent twice.
  function send(app, text, o = {}) {
    text = String(text || '').trim(); if (!text) return null;
    const a = read();
    if (o.key && a.some(x => x.app === app && x.key === o.key)) return null;
    const it = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), app, text: text.slice(0, 2000),
      tags: (o.tags || []).map(t => String(t).toLowerCase().replace(/[^\p{L}\p{N}_-]+/gu, '-')).filter(Boolean),
      kind: o.kind || 'insight', key: o.key || null, at: Date.now() };
    a.push(it);
    if (!write(a)) return null;
    try { bc && bc.postMessage(it.id); } catch (e) { /* ignore */ }
    return it;
  }
  const since = at => read().filter(x => x.at > (at || 0));
  const on = fn => {
    window.addEventListener('storage', e => { if (e.key === K) fn(); });
    if (bc) bc.onmessage = () => fn();
  };
  const name = app => APPS[app] || (app ? app[0].toUpperCase() + app.slice(1) : 'App');
  window.Orbit = { send, since, all: read, on, name, APPS };
})();

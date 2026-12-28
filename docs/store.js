// Saves progress on this device, straight after every tap.
// Groups: done-<list>, step, ms, fav, place, note, pin. Each is {key: value}.
window.Store = (() => {
  const KEY = 'leonida100', OK = /^(done-\w+|step|ms|fav|place|note|pin)$/;
  let m = {};
  try { m = JSON.parse(localStorage.getItem(KEY) || '{}').m || {}; } catch (e) {}
  const listeners = [];
  let failed = false;
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({m})); failed = false; } catch (e) { failed = true; } };
  const get = (g, k) => (m[g] || {})[k], all = g => m[g] || {};
  // null or false removes the key
  function set(g, k, v) { const o = m[g] = m[g] || {}; if (v === null || v === undefined || v === false) delete o[k]; else o[k] = v; persist(); }
  function load(text) {
    const d = JSON.parse(text); if (!d || typeof d !== 'object' || Array.isArray(d)) throw Error('bad');
    let n = 0; for (const g in d) { if (!OK.test(g) || !d[g] || typeof d[g] !== 'object') continue; m[g] = Object.assign(m[g] || {}, d[g]); n += Object.keys(d[g]).length; }
    if (!n) throw Error('empty'); persist(); return n;
  }
  // Another open tab changed something
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { m = JSON.parse(e.newValue).m || {}; } catch (x) { return; } listeners.forEach(f => f()); } });
  return {get, all, set, load, dump: () => JSON.stringify(m), broken: () => failed, onChange: f => listeners.push(f)};
})();
// The user's own screenshots, kept in this browser.
window.Pics = (() => {
  const open = () => new Promise((ok, no) => { const r = indexedDB.open('leonida100-pics', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = async (mode, f) => { const db = await open(); return new Promise((ok, no) => { const t = db.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }); };
  return {add: (id, b) => run('readwrite', s => s.put(b, id)), get: id => run('readonly', s => s.get(id)), del: id => run('readwrite', s => s.delete(id))};
})();

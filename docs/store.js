// Saves progress on this device, straight after every tap.
// There can be several playthroughs. The first one uses the key 'leonida100', the others 'leonida100-<id>'.
// Groups: done-<list>, step, ms, fav, place, note, pin. Each is {key: value}.
window.Store = (() => {
  const SLOTS = 'leonida100-slots', keyOf = id => id === '1' ? 'leonida100' : 'leonida100-' + id;
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const slots = () => { const s = read(SLOTS); return s && Array.isArray(s.list) && s.list.length ? s : {cur: '1', list: [{id: '1', n: 'Playthrough 1', p: 0}]}; };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); failed = false; } catch (e) { failed = true; } return !failed; };
  const first = slots(); let slot = first.list.some(x => x.id === first.cur) ? first.cur : first.list[0].id;
  const OK = /^(done-\w+|step|ms|fav|place|note|pin)$/;
  let m = {};
  const listeners = [];
  let failed = false;
  const pull = () => { m = (read(keyOf(slot)) || {}).m || {}; }; pull();
  const persist = () => write(keyOf(slot), {m});
  const get = (g, k) => (m[g] || {})[k], all = g => m[g] || {};
  // null or false removes the key
  function set(g, k, v) { const o = m[g] = m[g] || {}; if (v === null || v === undefined || v === false) delete o[k]; else o[k] = v; persist(); }
  function load(text) {
    const d = JSON.parse(text); if (!d || typeof d !== 'object' || Array.isArray(d)) throw Error('bad');
    let n = 0; for (const g in d) { if (!OK.test(g) || !d[g] || typeof d[g] !== 'object') continue; m[g] = Object.assign(m[g] || {}, d[g]); n += Object.keys(d[g]).length; }
    if (!n) throw Error('empty'); persist(); return n;
  }
  // Another open tab changed something
  addEventListener('storage', e => { if (e.key === keyOf(slot) && e.newValue) { pull(); listeners.forEach(f => f()); } if (e.key === SLOTS && !slots().list.some(x => x.id === slot)) location.reload(); });
  // Playthroughs. The list is read fresh each time, because another tab may have changed it.
  const change = f => { const s = slots(); f(s); return write(SLOTS, s); };
  const note = p => { const s = slots(), x = s.list.find(y => y.id === slot); if (x && x.p !== p) { x.p = p; write(SLOTS, s); } };
  const use = id => { if (!slots().list.some(x => x.id === id)) return; slot = id; pull(); change(s => { s.cur = id; }); };
  const create = () => { let k = 1; const s = slots(), id = Date.now().toString(36); while (s.list.some(x => x.n === 'Playthrough ' + k)) k++; s.list.push({id, n: 'Playthrough ' + k, p: 0}); if (!write(SLOTS, s)) return false; use(id); return true; };
  const rename = (id, n) => change(s => { const x = s.list.find(y => y.id === id); if (x && n) x.n = n; });
  // Returns the ids of the screenshots that belonged to it. The playthrough in use cannot be deleted.
  const remove = id => { if (id === slot) return []; const d = (read(keyOf(id)) || {}).m || {}; change(s => { s.list = s.list.filter(x => x.id !== id); }); try { localStorage.removeItem(keyOf(id)); } catch (e) {} return Object.values(d.note || {}).flatMap(x => x.p || []); };
  return {get, all, set, load, dump: () => JSON.stringify(m), broken: () => failed, onChange: f => listeners.push(f), slots: () => slots().list.map(x => ({...x, on: x.id === slot})), note, use, create, rename, remove};
})();
// The user's own screenshots, kept in this browser.
window.Pics = (() => {
  const open = () => new Promise((ok, no) => { const r = indexedDB.open('leonida100-pics', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = async (mode, f) => { const db = await open(); return new Promise((ok, no) => { const t = db.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }); };
  return {add: (id, b) => run('readwrite', s => s.put(b, id)), get: id => run('readonly', s => s.get(id)), del: id => run('readwrite', s => s.delete(id))};
})();

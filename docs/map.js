// Map of Leonida on a canvas. World metres: x east, y north. base.jpg = 8 m per pixel, detail tiles = 2 m per pixel.
window.GameMap = (() => {
  const X0 = -12288, Y0 = 12288, W = 18432, H = 22528, TILE = 4096, COLS = 5, ROWS = 6;
  const cv = document.getElementById('map'), cx = cv.getContext('2d');
  let w = 0, h = 0, dpr = 1, cam = {x: -2600, y: 300, s: .04}, pins = [], shown = [], sel = null, stamp = 0, onTap = () => {}, labels = [], raf = 0;
  const base = new Image(); base.onload = draw; base.src = 'map/base.jpg';
  // Squares that are open water have no detail image; the overview is used there.
  const HAVE = new Set('0-1 0-2 1-0 1-1 1-2 1-3 2-0 2-1 2-2 2-3 3-0 3-1 3-2 3-3 4-0 4-1 4-2 4-3 5-1 5-2'.split(' '));
  const tiles = new Map();
  const sx = x => (x - cam.x) * cam.s + w / 2, sy = y => (cam.y - y) * cam.s + h / 2;
  const minS = () => Math.max(w / W, h / H) * .9, maxS = 2.4;
  function clamp() { cam.s = Math.min(maxS, Math.max(minS(), cam.s)); cam.x = Math.min(X0 + W, Math.max(X0, cam.x)); cam.y = Math.min(Y0, Math.max(Y0 - H, cam.y)); }
  function draw() { if (!raf) raf = requestAnimationFrame(paint); }
  function tile(r, c) {
    const k = r + '-' + c; let t = tiles.get(k);
    if (t) { tiles.delete(k); tiles.set(k, t); return t; }
    t = new Image(); t.onload = draw; t.src = 'map/m' + k + '.jpg'; tiles.set(k, t);
    if (tiles.size > 8) tiles.delete(tiles.keys().next().value);
    return t;
  }
  function paint() {
    raf = 0; if (!w) return;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#2f93b1'; cx.fillRect(0, 0, w, h);
    if (base.complete && base.naturalWidth) cx.drawImage(base, sx(X0), sy(Y0), W * cam.s, H * cam.s);
    if (cam.s > .13) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = sx(X0 + c * TILE), y = sy(Y0 - r * TILE), z = TILE * cam.s;
      if (x > w || y > h || x + z < 0 || y + z < 0 || !HAVE.has(r + '-' + c)) continue;
      const t = tile(r, c); if (t.complete && t.naturalWidth) cx.drawImage(t, x, y, z + .5, z + .5);
    }
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    const zl = Math.log2(cam.s * 32); const used = [];
    for (const [n, x, y, mz, kind] of labels) {
      if (mz > zl || kind === 'ocean') continue; const a = sx(x), b = sy(y); if (a < 0 || b < 0 || a > w || b > h) continue;
      if (used.some(u => Math.abs(u[0] - a) < 84 && Math.abs(u[1] - b) < 20)) continue; used.push([a, b]);
      cx.font = '600 ' + (kind === 'county' ? 16 : 13) + 'px "Barlow Condensed",sans-serif'; cx.strokeStyle = '#0a2730cc'; cx.lineWidth = 3.5; cx.strokeText(n, a, b); cx.fillStyle = '#fff'; cx.fillText(n, a, b);
    }
    // Small dots for crowded pins, an icon where there is room for one.
    const icons = roomy(), by = new Map(); shown = [];
    for (const p of pins) { const a = sx(p.x), b = sy(p.y); if (a < -20 || b < -20 || a > w + 20 || b > h + 20) continue; shown.push([a, b, p]); if (p === sel || icons.has(p)) continue; const k = p.color + (p.done ? '-' : ''); let l = by.get(k); if (!l) by.set(k, l = []); l.push(a, b); }
    const r = cam.s < .06 ? 2.8 : cam.s < .12 ? 4.2 : 5.2;
    for (const [k, l] of by) { const d = k.endsWith('-'), s = stampOf(d ? k.slice(0, -1) : k, r), z = s.width / dpr; cx.globalAlpha = d ? .4 : 1; for (let i = 0; i < l.length; i += 2) cx.drawImage(s, l[i] - z / 2, l[i + 1] - z / 2, z, z); }
    cx.globalAlpha = 1;
    for (const [a, b, p] of shown) if (icons.has(p) && p !== sel) badge(p, a, b, cam.s < .06 ? 11 : 13);
    if (sel) { const a = sx(sel.x), b = sy(sel.y); cx.beginPath(); cx.arc(a, b, 25, 0, 7); cx.fillStyle = '#ffffff55'; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = '#fff'; cx.stroke(); badge(sel, a, b, 16); }
    cx.globalAlpha = 1;
  }
  // Each dot colour is drawn once and then stamped, which keeps thousands of pins quick.
  const stamps = new Map();
  function stampOf(c, r) { const k = c + r + '/' + dpr; let s = stamps.get(k); if (s) return s; s = document.createElement('canvas'); s.width = s.height = Math.ceil((r + 2) * 2 * dpr); const g = s.getContext('2d'), m = s.width / 2; g.beginPath(); g.arc(m, m, r * dpr, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 1.4 * dpr; g.strokeStyle = '#10222b'; g.stroke(); stamps.set(k, s); return s; }
  const pic = new Map();
  function icon(n) { let i = pic.get(n); if (!i) { i = new Image(); i.onload = draw; i.src = 'icons/' + n + '.svg'; pic.set(n, i); } return i; }
  function badge(p, a, b, r) {
    cx.globalAlpha = p.done ? .5 : 1; cx.beginPath(); cx.roundRect ? cx.roundRect(a - r, b - r, r * 2, r * 2, r * .55) : cx.rect(a - r, b - r, r * 2, r * 2);
    cx.fillStyle = p.color; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#10222b'; if (p.approx) cx.setLineDash([4, 3]); cx.stroke(); cx.setLineDash([]);
    const i = icon(p.done ? 'check' : p.icon), z = r * 1.3; if (i.complete && i.naturalWidth) cx.drawImage(i, a - z / 2, b - z / 2, z, z); cx.globalAlpha = 1;
  }
  // Which pins get an icon. Worked out per zoom step in map space, so it does not flicker while dragging.
  let roomKey = '', room = new Set();
  function roomy() {
    const z = Math.round(Math.log2(cam.s) * 3), k = z + '/' + stamp; if (k === roomKey) return room; roomKey = k; room = new Set();
    const c = (cam.s < .06 ? 66 : 38) / 2 ** (z / 3), used = new Map(), order = pins.slice().sort((a, b) => (b.top || 0) - (a.top || 0));
    for (const p of order) { const gx = Math.floor(p.x / c), gy = Math.floor(p.y / c); let ok = true;
      for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2 && ok; j++) for (const q of used.get((gx + i) + ',' + (gy + j)) || []) if (Math.abs(q.x - p.x) < c * .8 && Math.abs(q.y - p.y) < c * .8) { ok = false; break; }
      if (!ok) continue; const u = gx + ',' + gy; used.has(u) ? used.get(u).push(p) : used.set(u, [p]); room.add(p); }
    return room;
  }
  function size() { const r = cv.getBoundingClientRect(); if (!r.width) return; w = r.width; h = r.height; dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; clamp(); draw(); }
  const ro = new ResizeObserver(size); ro.observe(cv);
  function zoomAt(a, b, f) { const x = cam.x + (a - w / 2) / cam.s, y = cam.y - (b - h / 2) / cam.s; cam.s *= f; clamp(); cam.x = x - (a - w / 2) / cam.s; cam.y = y + (b - h / 2) / cam.s; clamp(); draw(); }
  const pt = new Map(); let moved = 0, last = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const mid = () => { const v = [...pt.values()]; return v.length > 1 ? [(v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2, Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1])] : [v[0][0], v[0][1], 0]; };
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} pt.set(e.pointerId, pos(e)); if (pt.size === 1) moved = 0; else moved = 99; last = mid(); });
  cv.addEventListener('pointermove', e => {
    if (!pt.has(e.pointerId)) return; pt.set(e.pointerId, pos(e)); const m = mid();
    moved += Math.abs(m[0] - last[0]) + Math.abs(m[1] - last[1]);
    if (moved > 6 || pt.size > 1) { cam.x -= (m[0] - last[0]) / cam.s; cam.y += (m[1] - last[1]) / cam.s; if (m[2] && last[2]) zoomAt(m[0], m[1], m[2] / last[2]); clamp(); draw(); }
    last = m;
  });
  const up = e => { if (!pt.has(e.pointerId)) return; const p = pt.get(e.pointerId); pt.delete(e.pointerId); if (pt.size) { last = mid(); return; }
    if (e.type === 'pointerup' && moved <= 6) tap(p[0], p[1]); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); const p = pos(e); zoomAt(p[0], p[1], Math.exp(-e.deltaY * .0022)); }, {passive: false});
  function tap(a, b) {
    const icons = roomy(); let best = null, d = 24;
    for (const [u, v, p] of shown) { const q = Math.hypot(u - a, v - b) - (icons.has(p) ? 8 : 0); if (q < d) { d = q; best = p; } }
    if (!best) return onTap(null);
    onTap(pins.filter(p => Math.hypot(p.x - best.x, p.y - best.y) < 4));
  }
  return {size, draw, center: () => [Math.round(cam.x), Math.round(cam.y)], zoom: f => zoomAt(w / 2, h / 2, f),
    go(x, y, s) { cam.x = x; cam.y = y; cam.s = s || Math.max(cam.s, .3); size(); clamp(); draw(); },
    fit() { cam = {x: -2600, y: 300, s: 0}; clamp(); draw(); },
    fitPins() { if (!pins.length) return; const a = pins.map(p => p.x), b = pins.map(p => p.y), l = Math.min(...a), r = Math.max(...a), o = Math.min(...b), u = Math.max(...b); cam.s = Math.min(.6, w * .8 / Math.max(200, r - l), h * .55 / Math.max(200, u - o)); clamp(); cam.x = (l + r) / 2; cam.y = (o + u) / 2; clamp(); draw(); },
    set(p) { pins = p; stamp++; if (sel) sel = p.find(q => q.id === sel.id) || sel; draw(); }, select(p, up) { sel = p; if (p && up) { cam.y = p.y - (h / 2 - up) / cam.s; cam.x = p.x; clamp(); } draw(); }, scale: () => cam.s, labels(l) { labels = l.slice().sort((a, b) => a[3] - b[3]); draw(); }, tapped(f) { onTap = f; }, probe: () => ({cam, w, h, n: pins.length, icons: roomy().size, sx, sy, seen: () => pins.some(p => { const a = sx(p.x), b = sy(p.y); return a > 10 && b > 120 && a < w - 10 && b < h - 20; })})};
})();

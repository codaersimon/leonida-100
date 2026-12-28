{
const $ = s => document.querySelector(s), view = $('#view'), sheet = $('#sheet'), body = $('#sheetbody');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => Number(n).toLocaleString('en-US');
const flat = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '');
const mem = {get(k, d) { try { return JSON.parse(localStorage.getItem('ui-' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('ui-' + k, JSON.stringify(v)); } catch (e) {} }};
const PHOTOS = 'https://gta6.fbritoferreira.com/screenshots/';

const COLOR = {Story: '#ff6f96', Collectibles: '#ffd75e', 'Magazines and styles': '#e9a8ff', 'WAiNK scans': '#64e3b0', Stunts: '#ff9d4d', Robberies: '#9be37a', Weapons: '#ff8b7a', Vehicles: '#5fd6e8', Activities: '#7fc8ff', World: '#c3b5ff', Services: '#e3eef0', Mine: '#ffffff'};
// key: [label, icon, group, what to do, extra hint]
const CATS = {
  miss: ['Missable items', 'hourglass', 'Story', 'Get it before it is gone.'], item: ['Unique mission items', 'gem', 'Story', 'Get it and keep it.', 'One-off weapons, cars and clothes from missions. They do not count for 100%, but some are gone for good.'], side: ['Side missions by strand', 'users', 'Story', 'Finish the mission.'], sidespot: ['Side mission spots', 'message-circle', 'Story', 'Go here to start or continue it.'],
  box: ['Yellow boxes', 'package-open', 'Collectibles', 'Open it.', 'The contents are random: a card, cash or jewelry.'], card: ['Collectible cards', 'wallet-cards', 'Collectibles', 'Pick it up once.', 'Some cards have several possible places. Finding one copy ticks them all.'], cards: ['Card sets', 'library', 'Collectibles', 'Complete the whole set.'], package: ['Hidden packages', 'package', 'Collectibles', 'Pick it up.'], flamingo: ['Cocaine flamingos', 'bird', 'Collectibles', 'Destroy it.'], meteor: ['Meteorites', 'star', 'Collectibles', 'Pick it up.'], scoop: ['Scoop containers', 'container', 'Collectibles', 'Open it.'], doubloon: ['Doubloons', 'coins', 'Collectibles', 'Pick it up.'], kenton: ['Kenton\'s treasures', 'gem', 'Collectibles', 'Dig it up with the metal detector.'], under: ['Underwater discoveries', 'waves', 'Collectibles', 'Dive down and discover it.'], med: ['Meditations', 'flower-2', 'Collectibles', 'Meditate with Jason AND Lucia.'], playlist: ['Unique playlists', 'music', 'Collectibles', 'Scan the poster.'], ahol: ['Ahol street art', 'spray-can', 'Collectibles', 'Find it.'], mural: ['1010 murals', 'palette', 'Collectibles', 'Find it.'], bottle: ['Messages in bottles', 'mail', 'Collectibles', 'Pick it up.'],
  mag: ['Magazines', 'book-open', 'Magazines and styles', 'Read or scan one copy.', 'You need one copy of each. The map shows every known copy; ticking one ticks them all.'], bookswap: ['Book swaps', 'repeat', 'Magazines and styles', 'Swap a book here.'], jstyle: ['Jason\'s styles', 'scissors', 'Magazines and styles', 'Scan the magazine.'], lstyle: ['Lucia\'s styles', 'sparkles', 'Magazines and styles', 'Scan the magazine.'], tattoo: ['Magazine tattoos', 'brush', 'Magazines and styles', 'Scan the magazine.'], watch: ['Luxury watches', 'watch', 'Magazines and styles', 'Take it or buy it.'], wear: ['Clothing pickups', 'shirt', 'Magazines and styles', 'Pick it up.'], read: ['Comics, logs, brochures', 'book-marked', 'Magazines and styles', 'Read it.'],
  landmark: ['WAiNK landmarks', 'landmark', 'WAiNK scans', 'Scan it with WAiNK.'], curiosity: ['WAiNK curiosities', 'scan-line', 'WAiNK scans', 'Scan it with WAiNK.'], sculpture: ['WAiNK sculptures', 'mountain', 'WAiNK scans', 'Scan it with WAiNK.'], noflush: ['No Flusher tags', 'tag', 'WAiNK scans', 'Scan it with WAiNK.', 'The tags, QR codes and posters of the No Flushers.'], peewee: ['Peewees billboards', 'megaphone', 'WAiNK scans', 'Scan it with WAiNK.'],
  stunt: ['Stunt jumps', 'rocket', 'Stunts', 'Land it cleanly.', 'The bonus challenge is optional.'], bridge: ['Under the bridge', 'plane', 'Stunts', 'Fly under it.', 'The Lapwing Mallard is the smallest plane and fits everywhere.'], knife: ['Knife flights', 'plane-takeoff', 'Stunts', 'Fly through the gap on your side.'], base: ['Base jumps', 'arrow-down-to-line', 'Stunts', 'Jump and land with the parachute.'], para: ['Parachute spots', 'wind', 'Stunts', 'Good place to jump. Not needed for 100%.'],
  gang: ['Gang operations', 'skull', 'Robberies', 'Rob it and take every key valuable.'], tip: ['Robbery opportunities', 'eye', 'Robberies', 'Rob it.'], bank: ['Banks', 'building-2', 'Robberies', 'Empty everything listed below.'], payday: ['Payday loans', 'banknote', 'Robberies', 'Empty the counter and the safe.'], smash: ['Smash and grabs', 'hammer', 'Robberies', 'Rob it.'], store: ['Stores to stick up', 'store', 'Robberies', 'Rob the cashier at gunpoint once.'], food: ['Restaurants and cafés', 'utensils', 'Robberies', 'Rob the cashier at gunpoint once.'], safe: ['Safes', 'vault', 'Robberies', 'Open it.'], towatm: ['Towable ATMs', 'truck', 'Robberies', 'Rip it out with a winch.'],
  uweapon: ['Unique weapons', 'crosshair', 'Weapons', 'Pick it up and keep it.'], weapon: ['Weapon pickups', 'swords', 'Weapons', 'Pick it up.'], spawn: ['Vehicle spawns', 'car', 'Vehicles', 'Take it.', 'Places where a car, boat or aircraft was seen. Some do not spawn every time.'], car: ['Unique vehicles (sets)', 'star', 'Vehicles', 'Scan it or take it.'], vreq: ['Vehicle requests', 'key-round', 'Vehicles', 'Deliver it.', 'Tip cars only appear after you got the tip.'],
  race: ['Races', 'flag', 'Activities', 'WIN the race. Second place does not count.'], racech: ['Race challenges', 'medal', 'Activities', 'Earn GOLD. Silver does not count.'], rangeg: ['Shooting range golds', 'target', 'Activities', 'Earn GOLD.'], drone: ['Drone trials', 'drone', 'Activities', ''], hoop: ['Basketball hoops', 'volleyball', 'Activities', 'Score once here.'], pool: ['Pool opponents', 'circle-dot', 'Activities', 'Beat the opponent.'], minigolf: ['Mini golf', 'flag-triangle-right', 'Activities', 'Finish a round.'], bret: ['Bret\'s Target Decks', 'locate-fixed', 'Activities', 'Finish the whole deck.'], chall: ['Challenges', 'trophy', 'Activities', ''], arcade: ['Arcades', 'gamepad-2', 'Activities', 'Start each game once.'], fish: ['Fishing spots', 'fish', 'Activities', 'Catch something here.'], animal: ['Unique animals', 'cat', 'Activities', 'Find it. Study it with binoculars first.'], hunt: ['Hunting and other animals', 'crosshair', 'Activities', 'Study it with binoculars first.'], golf: ['Golf', 'club', 'Activities', 'Play a round.'], table: ['Pool tables', 'circle-dot', 'Activities', 'Play here.'], range: ['Shooting ranges', 'target', 'Activities', 'Buy the waiver, then earn golds.'], meet: ['Car meets', 'car', 'Activities', 'Visit it.'],
  event: ['Random events', 'zap', 'World', 'Play the event.'], egg: ['Easter eggs', 'egg', 'World', 'Find it.'], kitty: ['Kitty Litter Labs', 'cat', 'World', 'Clear the lab.'], sight: ['Landmarks', 'landmark', 'World', 'See it.'],
  gun: ['Ammu-Nation', 'swords', 'Services'], mod: ['Mod shops', 'wrench', 'Services'], spray: ['Pay \'n\' Spray and wash', 'droplets', 'Services'], fence: ['Fences', 'handshake', 'Services'], clothes: ['Clothes and shoes', 'shopping-bag', 'Services'], hair: ['Hair and tattoos', 'scissors-line-dashed', 'Services'], shop: ['Electronics and more', 'smartphone', 'Services'], bar: ['Bars and clubs', 'martini', 'Services'], street: ['Street food', 'sandwich', 'Services'], gas: ['Gas and charging', 'fuel', 'Services'], atm: ['ATMs', 'credit-card', 'Services'], gym: ['Gyms', 'dumbbell', 'Services'], garage: ['Garages and parking', 'warehouse', 'Services'], house: ['Safehouses', 'house', 'Services'], rental: ['Car rental and dealers', 'key-round', 'Services'], bus: ['Bus, train, ferry', 'bus', 'Services'], air: ['Airports and helipads', 'tower-control', 'Services'], marina: ['Marinas', 'anchor', 'Services'], civic: ['Police, fire, hospital', 'shield', 'Services'],
  pin: ['My pins', 'map-pin', 'Mine']
};
const color = k => COLOR[(CATS[k] || CATS.miss)[2]], GROUPS = [...new Set(Object.values(CATS).map(c => c[2]))];
const KIND = {gone: 'Missable', later: 'Second chance', tip: 'Good to know'};
const NEED = new Set(REQS.flatMap(r => typeof r[7] === 'string' && !/^=|^story$/.test(r[7]) ? r[7].split(',') : []).concat('kenton', 'playlist', 'card'));
const IT = {}, BY = {}, UNIQ = {}, SIB = {}; let places = {};
const key = i => i.g || i.id;
const add = o => { if (IT[o.id]) return; IT[o.id] = o; (BY[o.cat] = BY[o.cat] || []).push(o); const s = o.cat + ':' + key(o); if (SIB[s]) SIB[s].push(o); else { SIB[s] = [o]; (UNIQ[o.cat] = UNIQ[o.cat] || []).push(o); } };
const at = q => q && places[q] ? {p: places[q].slice(0, 2), q: places[q][2]} : {};
const icon = (n, c) => `<img class="ic" src="icons/${n}.svg" alt="" ${c ? `style="background:${c}"` : ''}>`;

function build(d, spots) {
  places = d.places;
  MISSIONS.forEach((n, i) => add({id: 's' + (i + 1), cat: 'story', n, no: i + 1, a: 'Main mission ' + (i + 1)}));
  MISSABLES.forEach(m => add({id: m[0], cat: 'miss', ch: CHAPTERS.find(c => m[1] >= c.from && m[1] <= c.to).n, no: m[1], k: m[2], n: m[3], t: m[4], a: 'During or after: ' + MISSIONS[m[1] - 1], ...at(m[5])}));
  SIDE.forEach(s => s.ms.forEach((m, i) => add({id: 'x-' + m[0], cat: 'side', s, n: m[1], start: m[2], st: m[3], lose: m[4], reward: m[5], a: s.s, ...at(m[6])})));
  LOOT.forEach(([a, l]) => l.forEach(x => add({id: 'loot-' + x[0], cat: 'loot', n: x[1], t: x[2], a, ...at(x[3])})));
  TROPHIES.forEach(t => add({id: t[0], cat: 'trophy', n: t[1], t: t[2], a: 'Trophy', hid: t[3]}));
  MAGS.forEach(m => add({id: m[0], cat: 'mag', n: m[1], a: m[2], t: m[3], hint: 1, ...at(m[4])}));
  d.lists.kenton.forEach(i => add({id: i.id, cat: 'kenton', n: i.n, a: i.a, wreck: i.a}));
  d.lists.cards.forEach(i => add({id: i.id, cat: 'cards', n: i.n, t: i.t}));
  CHALLENGES.forEach(c => add({id: 'ch-' + c[0], cat: 'chall', n: c[2], a: c[1], goal: c[3]}));
  const range = spots.filter(s => s.c === 'range'), r1 = range.find(s => /griffin/i.test(s.n)), r2 = range.find(s => /rodgers/i.test(s.n));
  RANGE.forEach(r => { const s = r[2] === 'Rodgers Ranch' ? r2 : r1; add({id: r[0], cat: 'rangeg', n: r[1], a: r[2], t: r[3], nopin: 1, ...(s ? {p: [s.x, s.y]} : {})}); });
  for (const s of spots) {
    const o = {id: s.id, cat: s.c, n: s.n, p: [s.x, s.y], a: s.a, z: s.a, k: s.k, t: s.t, g: s.g, s: s.s};
    if (s.c === 'drone') { o.n = s.n.replace(/^.*? - /, ''); const f = flat(o.n).slice(0, 9), d = DRONES.find(x => flat(x[0]) === flat(o.n)) || DRONES.find(x => flat(x[0]).startsWith(f)); if (d) { o.a = `${d[1]}, trial ${d[2]} of 3`; o.goal = d[2] === 3 ? 'FINISH it. Any time counts. Opens after trials 1 and 2.' : `BEAT THE PAR TIME of ${d[3]}.`; } }
    if (s.c === 'racech') { const g = GOLDS.find(x => s.n.includes(x[0]) && s.n.includes(x[1])); if (g) { o.goal = 'GOLD: ' + g[2]; o.t = g[3]; } }
    if (s.c === 'bank') { o.vault = /vault/i.test(s.t || ''); o.st = ['Cash drawer', 'Safe'].concat(o.vault ? ['Bank vault'] : []); }
    if (s.c === 'payday') o.st = ['Cash at the counter', 'Safe'];
    if (s.c === 'med' && !s.g && !/ascent/i.test(s.n)) { o.c = 2; o.st = ['Jason', 'Lucia']; }
    if (s.c === 'kenton' && s.g && IT[s.g]) o.wreck = IT[s.g].a;
    if (s.c === 'mag' && s.g && IT[s.g]) o.title = IT[s.g].n;
    add(o); if (s.c === 'bret' && /^unique/i.test(s.n)) add({...o, id: 'an-' + s.id, cat: 'animal'});
  }
  BY.mag.forEach(i => { i.title = i.title || i.n; });
  const zoned = spots.filter(s => s.a);
  Object.values(IT).forEach(i => { if (i.z || !i.p || i.nopin) return; let d = 1e12; for (const s of zoned) { const q = (s.x - i.p[0]) ** 2 + (s.y - i.p[1]) ** 2; if (q < d) { d = q; i.z = s.a; } } });
  // Gang operations without a known position
  ['Stash House', 'Biker Hideout', 'Parlor Apartments', 'Saber Shipping Yard', 'Saber Shipping Facility'].forEach((n, i) => add({id: 'gang-x' + i, cat: 'gang', n, t: 'I have no position for this one yet. Pin it when you find it.'}));
  ITEMS.forEach(([id, n, type, src, k, t, link = [], ch, pin]) => {
    const no = MISSIONS.indexOf(src) + 1, sm = IT[src], at = [pin, ...link].map(x => IT[x]).find(x => x && x.cat !== 'miss' && x.p) || (sm && sm.p ? sm : null);
    add({id, cat: 'item', n, type, src, k: k || undefined, t, link, ch: ch || (no ? CHAPTERS.find(c => no >= c.from && no <= c.to).n : sm.s.ch), a: ITEM_FROM[id] || (no ? src : sm ? sm.n : 'Secret mission'), ...(at ? {p: at.p, z: at.z, q: at.q} : {})});
    link.forEach(x => ITEM_OF[x] = IT[id]);
  });
  Object.keys(BY).forEach(k => { if (CATS[k] && k !== 'side' && BY[k].filter(i => i.z && !i.nopin).length > 5) (FACETS[k] = FACETS[k] || []).push({n: 'Area', area: 1}); });
  // Ticks made before spots moved to a new category.
  [['car', 'spawn'], ['hunt', 'animal']].forEach(([a, b]) => Object.keys(Store.all('done-' + a)).forEach(k => { if (IT[k] && IT[k].cat === b) { Store.set('done-' + b, k, 1); Store.set('done-' + a, k, null); } }));
  GameMap.labels(d.labels);
}
// Finer filters: sel[category][facet] is the list of chosen labels, nothing chosen means all.
let sel = mem.get('sel', {}), zone = mem.get('zone', ''), lsel = {};
const memo = new Map();
const REG = {}; Object.entries(REGIONS).forEach(([r, l]) => l.split('|').forEach(a => REG[a] = r));
const regOf = i => i.z ? REG[i.z.replace(', Ultimate Edition', '')] || '' : '';
// In lists one entry stands for all its copies, so it belongs to every area that has a copy.
const regsOf = i => [...new Set((SIB[i.cat + ':' + key(i)] || [i]).map(regOf).filter(Boolean))];
const labelsOf = (i, n, list) => { const k = i.id + '/' + n + (list ? 'l' : ''); let l = memo.get(k); if (!l) { const f = FACETS[i.cat][n]; l = f.area ? list ? regsOf(i) : [regOf(i)].filter(Boolean) : f.f(i); if (f.area && !l.length) l = ['Area unknown']; memo.set(k, l); } return l; };
const fits = (i, s, skip = -1) => { const c = s[i.cat]; return !c || !FACETS[i.cat] || c.every((l, n) => n === skip || !l || !l.length || labelsOf(i, n, s === lsel).some(x => l.includes(x))); };
const inZone = i => !zone || (zone.startsWith('r:') ? regOf(i) === zone.slice(2) : i.z === zone);
const tally = l => { const seen = new Map(); l.forEach(i => { const k = key(i); if (!seen.has(k)) seen.set(k, i); }); let d = 0, t = 0; seen.forEach(i => { d += got(i); t += i.c || 1; }); return [d, t]; };
const RN = [...Object.keys(REGIONS), 'Area unknown'];
const chosen = (k, s) => (s[k] || []).reduce((n, l) => n + (l ? l.length : 0), 0);
function chips(k, s, src) {
  const all = (src === 'l' ? UNIQ[k] : BY[k]).filter(i => src === 'l' || (inZone(i) && !i.nopin && spotAny(i)));
  return (FACETS[k] || []).map((f, n) => [f, n]).sort((a, b) => !!b[0].area - !!a[0].area).map(([f, n]) => { const by = new Map(); all.filter(i => fits(i, s, n)).forEach(i => labelsOf(i, n, src === 'l').forEach(x => by.has(x) ? by.get(x).push(i) : by.set(x, [i])));
    const cur = (s[k] || [])[n] || [], names = [...new Set([...by.keys(), ...cur])].sort((a, b) => (a === f.rest) - (b === f.rest) || (f.area ? RN.indexOf(a) - RN.indexOf(b) : k === 'side' ? 0 : (by.get(b) || []).length - (by.get(a) || []).length || a.localeCompare(b, 'en', {numeric: true}))); if (names.length < 2 && !cur.length) return '';
    return `<p class="fname">${esc(f.n)}</p><div class="subs"><button class="sub1" data-sub="${k}" data-fn="${n}" data-src="${src}" data-l="" aria-pressed="${!cur.length}">All</button>${names.map(x => { const [d, t] = tally(by.get(x) || []); return `<button class="sub1" data-sub="${k}" data-fn="${n}" data-src="${src}" data-l="${esc(x)}" aria-pressed="${cur.includes(x)}">${f.area && t && d === t ? '✓ ' : ''}${esc(x)} <small>${d || f.area ? d + '/' : ''}${t}</small></button>`; }).join('')}</div>`; }).join('');
}
const ticked = i => !!Store.get('done-' + i.cat, key(i));
// A unique item can also be a missable, a weapon pin or a car. One tick is enough for all of them.
const isDone = i => ticked(i) || (i.cat === 'item' && i.link.some(x => IT[x] && ticked(IT[x])));
const ITEM_OF = {}, itemsOf = i => (BY.item || []).filter(x => x.src === (i.cat === 'story' ? i.n : i.id));
const gain = i => i.cat === 'miss' ? GAIN[i.id] || ITEM_OF[i.id]?.n || '' : i.cat === 'side' ? itemsOf(i).map(x => x.n).join(', ') || i.reward : i.cat === 'story' ? itemsOf(i).map(x => x.n).join(', ') : '';
// One sentence about the mission, and the optional things in it. Those have their own ticks and never decide whether the mission is done.
const about = i => ABOUT[i.cat === 'story' ? i.n : i.id] || '';
const hintsOf = i => { const its = itemsOf(i); return i.cat === 'story' ? BY.miss.filter(m => m.no === i.no && !its.includes(ITEM_OF[m.id])) : []; };
const extras = i => itemsOf(i).concat(hintsOf(i).filter(m => m.k !== 'tip'));
const isMission = i => i.cat === 'story' || i.cat === 'side';
const badges = i => { if (!isMission(i)) return ''; const x = extras(i), d = x.filter(isDone).length, st = !isDone(i) && i.st ? i.st.filter((_, n) => stepOn(i, n)).length : 0; return (x.length ? ` <span class="tag opt ${d === x.length ? 'full' : ''}">${d === x.length ? '✓ ' : ''}Optional ${d}/${x.length}</span>` : '') + (st ? ` <span class="tag">Steps ${st}/${i.st.length}</span>` : ''); };
const itemRow = x => row(x, `${x.type}. ${x.a}. ${x.t}`);
const stepOn = (i, n) => isDone(i) || !!Store.get('step', i.id + '.' + n);
const spot = i => { const p = Store.get('place', i.id); return p ? {p, own: 1} : i.p ? {p: i.p, q: i.q} : null; };
const copies = i => (SIB[i.cat + ':' + key(i)] || [i]).filter(x => !x.hint && spot(x));
const spotAny = i => i.hint && copies(i).length ? spot(copies(i)[0]) : spot(i) || (copies(i)[0] ? spot(copies(i)[0]) : null);
const got = i => isDone(i) ? i.c || 1 : i.c ? i.st.filter((_, n) => stepOn(i, n)).length : 0;
const cnt = k => (UNIQ[k] || []).reduce((n, i) => n + got(i), 0), total = k => (UNIQ[k] || []).reduce((n, i) => n + (i.c || 1), 0);
const sets = (l, f) => { const m = {}; l.forEach(i => { const k = f(i); m[k] = (m[k] ?? true) && isDone(i); }); return Object.values(m).filter(Boolean).length; };
const SPECIAL = {vault: () => BY.bank.filter(i => i.vault && stepOn(i, 2)).length, kenton: () => sets(UNIQ.kenton.filter(i => i.wreck), i => i.wreck), playlist: () => sets(UNIQ.playlist || [], i => i.n.replace(/ \d+$/, ''))};
const msVal = r => r[8] === 'n' ? r[7].filter((_, n) => Store.get('ms', r[0] + '.' + n)).length : Math.max(0, ...r[7].filter((v, n) => Store.get('ms', r[0] + '.' + n)));
const reqVal = r => Array.isArray(r[7]) ? msVal(r) : r[7][0] === '=' ? SPECIAL[r[7].slice(1)]() : r[7].split(',').reduce((n, k) => n + cnt(k), 0);
const pct = () => REQS.reduce((s, r) => s + share(r), 0);
const chapterNow = () => CHAPTERS.find(c => { for (let i = c.from; i <= c.to; i++) if (!Store.get('done-story', 's' + i)) return true; }) || CHAPTERS[4];
const goal = i => i.goal || (CATS[i.cat] || [])[3] || '';

const tick = i => `<input class="tick" type="checkbox" id="c-${i.id}" data-done="${i.id}" ${isDone(i) ? 'checked' : ''} aria-label="Done: ${esc(i.n)}">`;
function row(i, text, tag) {
  return `<div class="row ${isDone(i) ? 'done' : ''}" data-row="${i.id}">${tick(i)}<button class="line" data-open="${i.id}"><b>${esc(i.n)}</b>${i.k ? ` <span class="tag ${i.k}">${KIND[i.k]}</span>` : ''}${tag ? ` <span class="tag">${tag}</span>` : ''}${badges(i)}${isMission(i) && about(i) ? `<span>${esc(about(i))}</span>` : ''}${gain(i) ? `<span class="gain"><b>You get:</b> ${esc(gain(i))}</span>` : ''}${text ? `<span>${esc(text)}</span>` : ''}</button></div>`;
}
const bar = v => `<div class="bar"><i style="width:${Math.min(100, v * 100).toFixed(1)}%"></i></div>`;
const ring = (a, b) => `<span class="ring" style="--p:${b ? (a / b * 100).toFixed(1) : 0}%"><b>${a}/${b}</b></span>`;
const sky = p => { const y = 232 - p * 1.35; return `<svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9db4"/><stop offset="1" stop-color="#ffd3a1"/></linearGradient><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#ff6f96"/></linearGradient><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f93b1"/><stop offset="1" stop-color="#0a2730"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0h400v210H0z"/><circle cx="262" cy="${y}" r="58" fill="url(#sun)" clip-path="inset(0 0 ${Math.max(0, y + 58 - 206)}px 0)"/>
<path fill="#e77f9d" d="M0 192V160h16v-18h20v30h12v-46h18v52h16v-30h22v36h18v-54h14v-12h6v12h12v60h16v-34h26v26h20v-62h20v70h18v-40h24v32h16v-58h16v-16h5v16h15v62h20v-36h24v28h22v34z"/>
<path fill="#a34a72" d="M0 206v-20h26v-24h22v28h20v-14h30v20h34v-30h20v28h42v-12h26v12h40v-24h24v26h36v-16h30v20h50v26H0z"/>
<path fill="url(#sea)" d="M0 204h400v66H0z"/><path stroke="#ffd3a1" stroke-width="2.5" stroke-linecap="round" d="M236 214h52M246 223h34M228 232h26M268 232h30M250 242h20" opacity=".75"/>
<g fill="#0a2730"><path d="M352 270c4-52 2-92-10-134l7-2c14 42 17 84 15 136z"/><path d="M345 136c-20-18-42-16-56 2 20-8 38-6 56-2zM345 136c-6-26-26-38-48-32 22 4 36 14 48 32zM345 136c4-26 22-38 46-34-22 6-34 16-46 34zM345 136c22-14 42-8 52 12-18-12-34-14-52-12zM345 136c-14 8-20 24-16 42 4-18 10-30 16-42zM345 136c14 6 22 20 20 40-6-16-12-28-20-40z"/><path d="M0 271v-15c60-14 120-6 180 2s150 4 220-8v21z"/></g></svg>`; };

// ---------- 100% page
// The four sections of the game's own 100% list and their share.
const SECTIONS = [['Story', 50, ['Story']], ['Tasks', 27, ['Tasks', 'Robberies', 'Money']], ['Exploration and activities', 20, ['Collectibles', 'Activities']], ['Discovery', 3, ['Discovery']]];
const share = r => r[3] * Math.min(1, reqVal(r) / r[4]);
let cover = null;
Pics.get('cover').then(b => { if (b) { cover = URL.createObjectURL(b); if (tab === 'home' && !page && Object.keys(IT).length) refresh(); } }).catch(() => {});
const slotNow = () => Store.slots().find(s => s.on) || {n: 'Playthrough 1'};
const slotCard = () => { const l = Store.slots(); return `<details class="slots" data-mem="hreq" data-key="slots" ${openIn('hreq', 'slots')}><summary><h3>${esc(slotNow().n)}<small>${l.length > 1 ? `${l.length} playthroughs. Tap to switch` : 'Tap to start another playthrough'}</small></h3></summary>${l.map(s => `<div class="slot"><button data-slot="${s.id}" aria-pressed="${s.on}"><b>${s.on ? '✓ ' : ''}${esc(s.n)}</b><span class="count">${(s.p || 0).toFixed(1)}%</span></button><button data-slotedit="${s.id}" aria-label="Edit ${esc(s.n)}">Edit</button></div>`).join('')}<div class="btns"><button id="newslot">Start a new playthrough</button></div><p>Each playthrough has its own ticks, notes, favorites and pins. A new one starts empty; the others stay as they are.</p></details>`; };
const inSafari = () => navigator.maxTouchPoints > 1 && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && !navigator.standalone;
function home() {
  const p = pct(); Store.note(p); const c = chapterNow(), left = BY.miss.filter(i => i.no >= c.from && i.no <= c.to && i.k === 'gone' && !isDone(i)).length;
  const groups = [...new Set(REQS.map(r => r[1]))];
  return `<div class="hero ${cover ? 'art' : ''}">${cover ? `<img src="${cover}" alt="">` : sky(p)}<div><b>${p.toFixed(1)}%</b><span>of 100% completion</span></div></div>
<div class="btns"><button id="coverpick">${cover ? 'Change picture' : 'Use my own picture'}</button>${cover ? '<button id="coverdel">Remove picture</button>' : ''}</div><input id="coverfile" type="file" accept="image/*" hidden>
${inSafari() ? '<div class="stop"><h3>Put this app on your Home Screen first</h3><p>In Safari tap Share, then Add to Home Screen, and open it from there. The Home Screen app keeps its own progress, separate from Safari.</p></div>' : ''}${slotCard()}
<div class="stats"><div><b>${cnt('story')}/109</b><span>story missions</span></div><div><b>${REQS.filter(r => reqVal(r) >= r[4]).length}/35</b><span>goals reached</span></div></div>
<div class="secs">${SECTIONS.map(([n, w, g]) => { const v = REQS.filter(r => g.includes(r[1])).reduce((s, r) => s + share(r), 0); return `<div><header><b>${n}</b><span class="count">${v.toFixed(1)} / ${w}%</span></header>${bar(v / w)}</div>`; }).join('')}<p>Only what the game's 100% list asks for counts here. Trophies, loot and unique items have their own lists and do not change the percentage.</p></div>
<div class="stop"><h3>${left ? `${left} missable ${left === 1 ? 'thing' : 'things'} left in Chapter ${c.n}` : `Chapter ${c.n}: nothing missable left`}</h3><p>Point of no return: <b>${esc(c.stop)}</b>. Make a manual save before you start it.</p><button data-tab="miss" class="go">See the list</button></div>
<h2 class="sec">All 35 goals for 100%</h2><p>Goals fill up by themselves when you tick things on the map or in the lists. In the game the list appears after the story, but everything you do before counts.</p>
${groups.map(g => `<h3 class="sub">${g}</h3>${REQS.filter(r => r[1] === g).map(req).join('')}`).join('')}
<details data-mem="hreq" data-key="tro" ${openIn('hreq', 'tro')}><summary><h3>Trophies</h3>${ring(cnt('trophy'), 55)}</summary>${BY.trophy.map(i => i.hid && !isDone(i) ? `<div class="row" data-row="${i.id}">${tick(i)}<button class="line" data-reveal="${i.id}"><b>Hidden trophy</b><span>Tap to show it</span></button></div>` : `<div class="row ${isDone(i) ? 'done' : ''}" data-row="${i.id}">${tick(i)}<div class="line"><b>${esc(i.n)}</b><span>${esc(i.t)}</span></div></div>`).join('')}</details>
<details data-mem="hreq" data-key="codes" ${openIn('hreq', 'codes')}><summary><h3>Door and safe codes</h3></summary>${CODES.map(x => `<div class="code"><b>${esc(x[0])}</b><span class="count">${x[1]}</span></div>`).join('')}</details>
<details data-mem="hreq" data-key="off" ${openIn('hreq', 'off')}><summary><h3>Sharp map offline</h3></summary><p id="offtext">The sharpest map squares load when you zoom in and then stay on this device. Load all of them now if you want to play without internet (about 61 MB, better on Wi-Fi).</p><div class="btns"><button id="getmap">Load the whole map</button></div></details>
<details data-mem="hreq" data-key="bk" ${openIn('hreq', 'bk')}><summary><h3>Backup</h3></summary><p>Your progress is saved only on this device. Save a backup now and then. It holds the playthrough in use, ${esc(slotNow().n)}, without your own screenshots. Loading a backup adds its ticks to the playthrough in use.</p><div class="btns"><button id="copyb">Copy backup</button><button id="saveb">Save as file</button></div><p><textarea id="bktext" aria-label="Backup text" placeholder="Paste a backup here"></textarea></p><div class="btns"><button id="loadb">Load this backup</button></div></details>
<small class="src">Unofficial fan project, not connected to Rockstar Games. Guides are in my own words and may contain mistakes. The percentage weights are estimates.<br>
Spots and photos: <a href="https://github.com/fbritoferreira/gta6">Map data from Open GTA 6 Map (fbritoferreira)</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Changes: sorted into new categories, duplicates joined, names numbered. The photos load from that project; game images belong to Rockstar Games and are not part of the licence.<br>
Map: GTA VI Landmarks Data and GTA VI Map Tiles, <a href="https://map.gtadb.org">map.gtadb.org</a>, CC BY 4.0. Changes: tiles combined and recompressed.<br>Icons: <a href="https://lucide.dev">Lucide</a>, <a href="icons/LICENSE.txt">ISC licence</a>.</small>`;
}
const openIn = (k, v) => mem.get(k, []).includes(v) ? 'open' : '';
function req(r) {
  const v = reqVal(r), ok = v >= r[4], $m = r[8] === '$' ? '$' : '', src = r[7];
  const link = src === 'story' ? '<button class="more" data-tab="missions">Missions</button>' : typeof src === 'string' ? (src === '=vault' ? ['bank'] : src === '=kenton' ? ['kenton'] : src === '=playlist' ? ['playlist'] : src.split(',')).map(k => `<button class="more" data-list="${k}">${CATS[k][0]}</button>`).join('') : '';
  return `<div class="req ${ok ? 'ok' : ''}" data-req="${r[0]}"><header><b>${ok ? '✓ ' : ''}${esc(r[2])}</b><span class="count">${$m}${num(Math.min(v, r[5]))} / ${$m}${num(r[4])}</span></header>${bar(v / r[4])}<p>${esc(r[6])}${r[5] > r[4] ? ` ${num(r[4])} of ${num(r[5])} are enough.` : ''}</p>${Array.isArray(src) ? `<div class="btns">${src.map((x, n) => { const on = r[8] === 'n' ? !!Store.get('ms', r[0] + '.' + n) : x <= v; return `<button class="mile" data-ms="${r[0]}" data-n="${n}" aria-pressed="${on}">${on ? '✓ ' : ''}${r[8] === 'n' ? esc(x) : $m + num(x)}</button>`; }).join('')}</div>` : `<div class="btns">${link}</div>`}</div>`;
}

// ---------- missables
function miss() {
  const now = chapterNow().n, sel = mem.get('ch', 0) || now, c = CHAPTERS[sel - 1], only = mem.get('mopen', true);
  let list = BY.miss.filter(i => i.no >= c.from && i.no <= c.to); const all = list.length; if (only) list = list.filter(i => !isDone(i));
  const more = BY.item.filter(i => i.ch === sel && !i.link.some(x => IT[x]?.cat === 'miss') && !(only && isDone(i))).sort((a, b) => (b.k === 'gone') - (a.k === 'gone'));
  return `<div class="scroll" role="group" aria-label="Chapter">${CHAPTERS.map(x => `<button class="chip" data-ch="${x.n}" aria-pressed="${x.n === sel}">Chapter ${x.n}${x.n === now ? ' (now)' : ''}</button>`).join('')}</div>
<div class="stop"><h3>Point of no return: ${esc(c.stop)}</h3><p>${esc(c.stopText)}</p></div>
<div class="btns"><button class="chip" id="mopen" aria-pressed="${only}">Only what is left</button></div>
<h2 class="sec">Get these in Chapter ${sel}</h2>
${list.length ? list.map(i => row(i, `${i.t} (${i.a.replace('During or after: ', '')})`)).join('') : `<p class="pad">${all ? 'Everything here is ticked off.' : 'Nothing missable here.'}</p>`}
${more.length ? `<h2 class="sec">More unique items from Chapter ${sel}</h2><p>One-off items from missions that open here. Only those marked Missable can be lost.</p>${more.map(itemRow).join('')}` : ''}
${sel === 5 ? `<details><summary><h3>Best ending (spoiler)</h3></summary><p class="warn">${esc(ENDING)}</p></details>` : ''}`;
}

// ---------- missions
const inCh = (i, c) => i.cat === 'story' ? i.no >= c.from && i.no <= c.to : i.s.ch === c.n;
const strandOpen = id => mem.get('sopen', []).includes(id);
function strand(s, ms, where) {
  const d = ms.filter(isDone).length, next = ms.find(i => !isDone(i));
  return `<details class="strand" data-mem="sopen" data-key="${s.id}" ${strandOpen(s.id) ? 'open' : ''}><summary>${icon('users', COLOR.Story)}<h3>${esc(s.s)}<small>${next ? 'Next: ' + esc(next.n) : 'Strand complete'}${where ? `. From Chapter ${s.ch}` : ''}${s.only ? `, ${s.only} only` : ''}</small></h3>${ring(d, ms.length)}</summary>${s.risk ? `<div class="warn"><b>Be careful</b><p>${esc(s.risk)}</p></div>` : ''}${s.t ? `<p>Trophy: ${esc(s.t)}</p>` : ''}${ms.map(i => row(i, i.lose ? 'Do not miss: ' + i.lose : '', `Part ${i.s.ms.findIndex(m => 'x-' + m[0] === i.id) + 1}`)).join('')}${ms.some(spotAny) ? `<div class="btns"><button class="more" data-strand="${esc(s.s)}">Show strand on map</button></div>` : ''}</details>`;
}
const strandsOf = l => [...new Set(l.map(i => i.s))].map(s => [s, l.filter(i => i.s === s)]);
function missions() {
  const f = mem.get('mf', 'all'), shown = mem.get('mshow', []), all = [...BY.story, ...BY.side], done = all.filter(isDone).length, now = chapterNow(), next = BY.story.find(i => !isDone(i));
  const F = {all: ['All', all.length], main: ['Main', BY.story.length], side: ['Side', BY.side.length], lose: ['Missable', 0]};
  const pick = i => f === 'all' || (f === 'main' && i.cat === 'story') || (f === 'side' && i.cat === 'side') || (f === 'lose' && (i.cat === 'side' ? i.lose || i.s.risk : BY.miss.some(m => m.no === i.no && m.k === 'gone')));
  const nm = next ? BY.miss.filter(m => m.no === next.no && !isDone(m)).length : 0;
  return `<div class="panel"><header><b class="big">${done} of ${all.length}</b><span>Chapter ${now.n} of 5</span></header><div class="segs">${CHAPTERS.map(c => { const l = all.filter(i => inCh(i, c)), d = l.filter(isDone).length; return `<div style="flex:${l.length}">${bar(l.length ? d / l.length : 0)}</div>`; }).join('')}</div></div>
${next ? `<button class="next" data-open="${next.id}"><span><small>Next mission</small><b>${esc(next.n)}</b><span>${nm ? `${nm} ${nm === 1 ? 'thing' : 'things'} to watch out for` : 'Nothing to miss here'}</span></span>${icon('chevron-right', '#ff6f96')}</button>` : ''}
<div class="scroll" role="group" aria-label="Filter">${Object.entries(F).map(([k, v]) => `<button class="chip" data-mf="${k}" aria-pressed="${k === f}">${v[0]}${v[1] ? ' ' + v[1] : ''}</button>`).join('')}</div>
${f === 'side' ? `<h2 class="sec">${SIDE.length} strands</h2>${strandsOf(BY.side).map(([s, m]) => strand(s, m, 1)).join('')}` : CHAPTERS.map(c => { const al = all.filter(i => inCh(i, c) && pick(i)), l = al.filter(i => i.cat === 'story'), sm = al.filter(i => i.cat === 'side'), d = l.filter(isDone), o = l.filter(i => !isDone(i)); if (!al.length) return ''; const s = shown.includes(c.n);
    const line = i => row(i, i.cat === 'side' ? i.a : '', i.cat === 'side' ? 'Side' : BY.miss.some(m => m.no === i.no && m.k === 'gone' && !isDone(m)) ? 'Missable inside' : '');
    return `<div class="chap"><h2>Chapter ${c.n}</h2>${ring(al.filter(isDone).length, al.length)}</div>${d.length ? `<button class="donebar" data-mshow="${c.n}">${icon('check', '#64e3b0')}<span>${d.length} done${(n => n ? `<small>Still open: ${n} optional ${n === 1 ? 'thing' : 'things'}</small>` : '')(d.flatMap(extras).filter(x => !isDone(x)).length)}</span><b>${s ? 'Hide' : 'Show'}</b></button>${s ? d.map(line).join('') : ''}` : ''}${o.map(line).join('')}${f !== 'side' && l.some(i => i.cat === 'story' && !isDone(i)) ? `<div class="btns"><button class="more" data-chdone="${c.n}">Mark all story missions of Chapter ${c.n} as done</button></div>` : ''}${sm.length ? `<h3 class="sub">Side strands from Chapter ${c.n}</h3>${strandsOf(sm).map(([x, m]) => strand(x, m)).join('')}` : ''}`; }).join('')}`;
}
let page = null;
function mission() {
  const i = IT[page], st = i.st || [], on = st.map((_, n) => stepOn(i, n)), cur = on.indexOf(false), its = itemsOf(i), hints = hintsOf(i), ex = extras(i), pays = i.reward || PAYS[i.n], s = spot(i), c = i.cat === 'story' ? CHAPTERS.find(c => inCh(i, c)).n : i.s.ch;
  return `<div class="hero small">${sky(30)}<div><span>${i.cat === 'story' ? `Chapter ${c}, main mission ${i.no}` : `From Chapter ${c}, ${esc(i.a)}${i.s.only ? `, ${i.s.only} only` : ''}`}</span><h2>${esc(i.n)}</h2></div></div>
${about(i) ? `<p class="about">${esc(about(i))}</p>` : ''}
<label class="fin ${isDone(i) ? 'done' : ''}"><input class="tick" type="checkbox" data-done="${i.id}" ${isDone(i) ? 'checked' : ''}><span><b>Mission completed</b><small>${ex.length ? 'The optional things below have their own ticks.' : 'Same tick as in the mission list.'}</small></span></label>
${s ? `<div class="btns"><button data-map="${i.id}">Show on map</button></div>` : ''}
${its.length || hints.length ? `<div class="chap"><h2>Optional</h2>${ex.length ? `<span class="count">${ex.filter(isDone).length} of ${ex.length}</span>` : ''}</div><p>Track these on their own. They are not needed to complete the mission.</p>${its.map(itemRow).join('')}${hints.map(m => row(m, m.t)).join('')}` : i.cat === 'story' ? '<p>I know of nothing optional or missable in this mission.</p>' : ''}${pays ? `<h3 class="sub">Reward</h3><p>${esc(pays)}</p>` : ''}
${i.lose ? `<div class="warn"><b>Do not miss</b><p>${esc(i.lose)}</p></div>` : ''}${i.s?.risk ? `<div class="warn"><b>Be careful</b><p>${esc(i.s.risk)}</p></div>` : ''}
${i.start ? `<h3 class="sub">How it starts</h3><p>${esc(i.start)}</p>` : ''}
${st.length ? `<div class="chap"><h2>Steps</h2><span class="count">${on.filter(Boolean).length} of ${st.length}</span></div>${bar(on.filter(Boolean).length / st.length)}${steps(i, cur)}` : ''}
${i.cat === 'side' && i.s.ms.length > 1 ? `<h3 class="sub">The whole strand</h3>${BY.side.filter(x => x.s === i.s).map((x, n) => row(x, x === i ? 'You are here' : '', `Part ${n + 1}`)).join('')}` : ''}${i.s?.t ? `<h3 class="sub">Trophy</h3><p>${esc(i.s.t)}</p>` : ''}${notes(i.id)}`;
}
const steps = (i, cur = -1) => `<div class="steps">${i.st.map((x, n) => `<label class="${stepOn(i, n) ? 'done' : ''} ${n === cur ? 'cur' : ''}"><input class="tick" type="checkbox" data-step="${i.id}" data-n="${n}" ${stepOn(i, n) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>`;

// ---------- lists
let more = {};
// Everything worth collecting, sorted by area.
let regs = null;
const HUNTS = () => Object.keys(CATS).filter(k => UNIQ[k] && (['Collectibles', 'Magazines and styles', 'WAiNK scans', 'Stunts', 'Robberies'].includes(CATS[k][2]) || ['uweapon', 'hoop', 'kitty', 'animal', 'car'].includes(k)) && k !== 'para');
function regItems(r, k) { if (!regs) { regs = {}; HUNTS().forEach(c => UNIQ[c].forEach(i => regsOf(i).forEach(x => ((regs[x] = regs[x] || {})[c] = regs[x][c] || []).push(i)))); } return (regs[r] || {})[k] || []; }
const regCats = r => HUNTS().filter(k => regItems(r, k).length && (!mem.get('lneed', false) || NEED.has(k)));
const regBody = (r, k) => { const l = regItems(r, k); return `<div class="btns"><button data-rmap="${esc(r)}" data-k="${k}">Show on map</button></div>${l.filter(i => !isDone(i)).concat(l.filter(isDone)).map(i => row(i, [i.goal, i.z && i.z !== r ? i.z : '', i.t].filter(Boolean).join('. ').replace(/\.\. /g, '. '))).join('')}`; };
const rcount = (r, k) => { const [d, t] = tally(regItems(r, k)); return `${d === t ? '✓ ' : ''}${d}/${t}`; };
const rring = r => { const [d, t] = regCats(r).reduce((s, k) => { const x = tally(regItems(r, k)); return [s[0] + x[0], s[1] + x[1]]; }, [0, 0]); return ring(d, t); };
const byArea = () => `<p>Work through the map one area at a time. The 12 areas are my own grouping. Things with several possible places appear in every area that has one.</p>${Object.keys(REGIONS).map(r => `<details class="reg" data-mem="aopen" data-key="${esc(r)}" ${openIn('aopen', r)}><summary><h3>${esc(r)}<small>${esc(REGIONS[r].split('|').slice(0, 4).join(', '))}</small></h3><span data-rring="${esc(r)}">${rring(r)}</span></summary><div class="btns"><button data-rmap="${esc(r)}">Show everything here on the map</button></div>${regCats(r).map(k => `<details class="rk" data-lazy="${k}" data-reg="${esc(r)}" data-mem="aopen" data-key="${esc(r)}/${k}" ${openIn('aopen', r + '/' + k)}><summary>${icon(CATS[k][1], color(k))}<h3>${CATS[k][0]}</h3><span class="count" data-rcnt="${k}" data-r="${esc(r)}">${rcount(r, k)}</span></summary><div class="lz">${openIn('aopen', r + '/' + k) ? regBody(r, k) : ''}</div></details>`).join('')}</details>`).join('')}`;
function lists() {
  const area = mem.get('lby', 'cat') === 'area';
  return `<div class="scroll" role="group" aria-label="Sort lists"><button class="chip" data-lby="cat" aria-pressed="${!area}">By category</button><button class="chip" data-lby="area" aria-pressed="${area}">By area</button></div>` + (area ? `<div class="btns"><button class="chip" id="lneed" aria-pressed="${mem.get('lneed', false)}">Only what counts for 100%</button></div>${byArea()}` : catLists());
}
function catLists() {
  const gs = GROUPS.filter(g => !['Story', 'Services', 'Mine'].includes(g)), st = ['stunt', 'bridge', 'knife', 'base'].reduce((n, k) => n + cnt(k), 0), only = mem.get('lneed', false);
  const one = k => `<details data-lazy="${k}" data-mem="lopen" data-key="${k}" ${openIn('lopen', k)}><summary>${icon(CATS[k][1], color(k))}<h3>${CATS[k][0]}</h3><span class="count" data-cnt="${k}">${cnt(k)}/${total(k)}</span></summary><div class="lz">${openIn('lopen', k) ? listBody(k) : ''}</div></details>`;
  return `<div class="btns"><button class="chip" id="lneed" aria-pressed="${only}">Only what counts for 100%</button></div>` + (only ? '' : `<h2 class="sec">From missions</h2>${one('item')}`) + gs.map(g => { const ks = Object.keys(CATS).filter(k => CATS[k][2] === g && UNIQ[k] && (!only || NEED.has(k))); return ks.length ? `<h2 class="sec">${g}</h2>${g === 'Stunts' ? `<p>${st} of 397 done. 250 for the trophy, 300 for 100%.</p>${bar(st / 300)}` : ''}${ks.map(k => k === 'spawn' && only ? '' : one(k)).join('')}` : ''; }).join('') +
  `<h2 class="sec">Best loot by area</h2>${LOOT.map(([a, l], n) => `<details data-mem="lopen" data-key="loot${n}" ${openIn('lopen', 'loot' + n)}><summary><h3>${esc(a)}</h3><span class="count">${l.length}</span></summary>${l.map(x => row(IT['loot-' + x[0]], x[2])).join('')}</details>`).join('')}`;
}
function listBody(k) {
  const all = (UNIQ[k] || []).filter(i => fits(i, lsel)), l = all.filter(i => !isDone(i)).concat(all.filter(isDone)), n = more[k] || 60, r = REQS.find(r => typeof r[7] === 'string' && r[7].split(',').includes(k));
  return `<p>${[goalText(k), CATS[k][4], r && `For 100%: ${num(r[4])} of ${num(r[5])}${r[7].includes(',') ? ' together with the related lists' : ''}.`].filter(Boolean).map(esc).join(' ')}</p>${chips(k, lsel, 'l')}${all.some(spotAny) ? `<div class="btns"><button data-showmap="${k}">Show on map</button></div>` : ''}${l.slice(0, n).map(i => row(i, [i.goal, i.a, i.t].filter(Boolean).join('. ').replace(/\.\. /g, '. '))).join('')}${l.length > n ? `<div class="btns"><button data-more="${k}">Show ${Math.min(100, l.length - n)} more</button></div>` : ''}`;
}
const goalText = k => k === 'drone' ? 'Beat the par time on trials 1 and 2 of each place. Trial 3 only needs a finish.' : CATS[k][3];

// ---------- map
const onMap = k => (BY[k] || []).some(i => !i.nopin && spot(i));
const DEFAULT = [...NEED, 'miss', 'side', 'box', 'uweapon', 'safe'];
let on = new Set(mem.get('on2', DEFAULT)), hide = mem.get('hide', true), placing = null, showing = null;
const PRE = {'100%': [...NEED, 'miss', 'side'], Missable: ['miss', 'item'], Stunts: ['stunt', 'bridge', 'knife', 'base'], WAiNK: ['landmark', 'curiosity', 'sculpture', 'noflush', 'peewee'], 'Clothes and watches': ['wear', 'watch', 'item'], Diving: ['under', 'doubloon', 'meteor', 'flamingo', 'package', 'box', 'safe', 'card', 'weapon', 'wear'], Magazines: ['mag', 'bookswap', 'jstyle', 'lstyle', 'tattoo', 'watch'], Vehicles: ['spawn', 'car', 'vreq'], Weapons: ['uweapon', 'weapon'], Cards: ['card'], Animals: ['animal'], Loot: ['box', 'safe', 'package', 'bank', 'payday', 'smash', 'gang', 'towatm', 'uweapon'], Races: ['race', 'racech', 'drone'], Everything: Object.keys(CATS).filter(k => CATS[k][2] !== 'Services')};
const randyList = () => [...new Set(BY.spawn.flatMap(i => labelsOf(i, 1)))].filter(x => x !== 'Not on his list');
const facetAt = (k, n, l) => { const a = FACETS[k].map(() => []); a[FACETS[k].findIndex(f => f.n === n)] = [l]; return a; };
const QUICK = {}, labelsAll = (k, n) => [...new Set(BY[k].flatMap(i => labelsOf(i, n)))];
function pins() {
  const out = []; let d = 0, t = 0;
  on.forEach(k => {
    if (k === 'pin') { for (const [id, p] of Object.entries(Store.all('pin'))) { const x = !!Store.get('done-pin', id); if (!x || !hide || id === showing) out.push({id, x: p.x, y: p.y, color: '#fff', icon: 'map-pin', done: x, top: 5}); } return; }
    if (!BY[k]) return; const c = color(k), ic = CATS[k][1], top = chosen(k, sel) ? 4.5 : k === 'miss' ? 4 : k === 'side' ? 3 : NEED.has(k) ? 2 : CATS[k][2] === 'Services' ? 0 : 1;
    const list = BY[k].filter(i => fits(i, sel) && inZone(i)); const n = tally(list); d += n[0]; t += n[1];
    for (const i of list) { if (i.nopin || (i.hint && copies(i).length)) continue; const s = spot(i); if (!s) continue; const x = isDone(i); if (x && hide && i.id !== showing) continue; out.push({id: i.id, x: s.p[0], y: s.p[1], color: c, icon: ic, approx: !!s.q, done: x, top}); }
  });
  if (showing && IT[showing] && !out.some(p => p.id === showing)) { const i = IT[showing], s = spotAny(i); if (s) out.push({id: showing, x: s.p[0], y: s.p[1], color: color(i.cat), icon: (CATS[i.cat] || CATS.miss)[1], approx: !!s.q, done: isDone(i)}); }
  GameMap.set(out);
  const same = a => a.length === on.size && a.every(k => on.has(k));
  $('#chips').innerHTML = `<button class="chip" id="hide" aria-pressed="${hide}">Hide found</button>` + (zone ? `<button class="chip" id="nozone" aria-pressed="true">${esc(zone.replace(/^r:/, ''))} ✕</button>` : '') + Object.entries(PRE).map(([n, a]) => { const q = QUICK[n]; return `<button class="chip" data-pre="${n}" aria-pressed="${same(a) && sig(q || {}) === sig(sel)}">${n}</button>`; }).join('');
  $('#found').innerHTML = `<b>${num(d)} / ${num(t)}</b> found`; $('#ncat').textContent = [...on].filter(k => k === 'pin' || onMap(k)).length;
}
// Jump to the pins when none of them is on screen.
const look = () => { const p = GameMap.probe(); if (!p.seen()) GameMap.fitPins(); };
const saveMap = () => { mem.set('on2', [...on]); mem.set('sel', sel); mem.set('zone', zone); mem.set('hide', hide); pins(); };
const sig = s => Object.keys(s).filter(k => chosen(k, s)).sort().map(k => k + s[k].map((l, n) => n + ':' + (l || []).slice().sort()).filter(x => !/^\d+:$/.test(x))).join();
let openCat = new Set(), fq = '';
function catRow(k) {
  if (k !== 'pin' && !onMap(k)) return '';
  const sv = CATS[k][2] === 'Services' || k === 'pin', n = k === 'pin' ? [0, Object.keys(Store.all('pin')).length] : tally(BY[k].filter(i => fits(i, sel) && inZone(i))), has = !!FACETS[k], ch = chosen(k, sel), o = has && openCat.has(k);
  const hay = flat([CATS[k][0], CATS[k][2]].join(' ')), subs = has ? flat([...new Set(BY[k].flatMap(i => FACETS[k].flatMap((f, x) => labelsOf(i, x))))].join(' | ')) : '', hit = !fq || hay.includes(fq), subhit = fq && !hit && subs.includes(fq); if (!hit && !subhit) return '';
  return `<div class="cat"><button class="sw" data-f="${k}" aria-pressed="${on.has(k)}">${icon(CATS[k][1], color(k))}<span>${CATS[k][0]}${NEED.has(k) ? ' <i class="tag">100%</i>' : ''}</span><small>${sv ? num(n[1]) : `${num(n[0])}/${num(n[1])}`}</small></button>${has ? `<button class="more" data-ocat="${k}" aria-expanded="${o || !!subhit}">${ch ? ch + ' chosen' : 'Refine'}</button>` : `<button class="more" data-only="${k}">Only</button>`}${o || subhit ? `<div class="refine">${chips(k, sel, 'm')}<div class="btns"><button class="more" data-only="${k}">Show only this on the map</button></div></div>` : ''}</div>`;
}
const catList = () => GROUPS.map(g => { const rows = Object.keys(CATS).filter(k => CATS[k][2] === g).map(catRow).join(''); return rows ? `<div class="chap"><h3>${g}</h3>${fq ? '' : `<button class="more" data-fg="${g}">All on or off</button>`}</div>${rows}` : ''; }).join('') || '<p>No category matches. Use “Find a spot” to search single places.</p>';
function filters(keep) {
  if (!keep) fq = ''; const zs = {}; Object.values(IT).forEach(i => { if (i.z) zs[i.z] = (zs[i.z] || 0) + 1; });
  open(`<h2>Categories</h2><input id="fq" type="search" placeholder="Filter: sniper, flamingo, supercars…" aria-label="Filter categories" autocomplete="off" value="${esc(fq)}"><label class="zone">Area <select id="zone"><option value="">Whole map</option><optgroup label="Large areas">${Object.keys(REGIONS).map(x => `<option ${zone === 'r:' + x ? 'selected' : ''} value="r:${esc(x)}">${esc(x)}</option>`).join('')}</optgroup><optgroup label="Single places">${Object.keys(zs).sort().map(z => `<option ${z === zone ? 'selected' : ''} value="${esc(z)}">${esc(z)} (${num(zs[z])})</option>`).join('')}</optgroup></select></label><div class="btns"><button data-fall="1">Show all</button><button data-fall="0">Show none</button><button data-fall="2">Only for 100%</button><button id="reset">Reset refinements</button></div><div id="cats">${catList()}</div><p>A dashed pin only marks the area, not the exact spot.</p>`, true);
}
const recat = () => { const e = $('#cats'), y = sheet.scrollTop; if (e) { e.innerHTML = catList(); sheet.scrollTop = y; } };
GameMap.tapped(list => {
  if (placing) return; if (!list) { if (sheet.open) sheet.close(); return; }
  if (list.length === 1) { showing = list[0].id; detail(list[0].id); return GameMap.select(list[0], Math.min(innerHeight * .28, 230)); }
  GameMap.select(list[0], 200);
  open(`<h2>${list.length} things here</h2>${list.map(p => { const i = IT[p.id]; return i ? row(i, (CATS[i.cat] || [i.a])[0]) : `<button class="line" data-open="${esc(p.id)}"><b>${esc(Store.get('pin', p.id)?.n)}</b><span>My pin</span></button>`; }).join('')}`);
});
function showOnMap(id) {
  const i = IT[id], tgt = i && (i.hint && copies(i)[0] || i), s = tgt && spot(tgt) || (i && spotAny(i)); if (!s) return;
  showing = tgt.id; go('map'); pins(); detail(tgt.id); GameMap.go(s.p[0], s.p[1], s.q ? .14 : .7); GameMap.select({id: tgt.id, x: s.p[0], y: s.p[1], color: color(tgt.cat), icon: (CATS[tgt.cat] || CATS.miss)[1], approx: !!s.q, done: isDone(tgt)}, Math.min(innerHeight * .28, 230));
}
function nextNear(id) {
  const i = IT[id], a = spotAny(i); let b = null, d = 1e12; if (!a) return;
  for (const x of BY[i.cat]) { if (x.id === id || key(x) === key(i) || isDone(x) || x.nopin || (tab === 'map' && !(fits(x, sel) && inZone(x)))) continue; const s = spot(x); if (!s) continue; const q = (s.p[0] - a.p[0]) ** 2 + (s.p[1] - a.p[1]) ** 2; if (q < d) { d = q; b = x; } }
  b ? showOnMap(b.id) : toast('That was the last one');
}
function place(what, label) { placing = what; if (sheet.open) sheet.close(); go('map'); $('#cross').hidden = $('#place').hidden = false; $('#zoom').hidden = $('#found').hidden = true; $('#placename').textContent = label; }
function endPlace() { placing = null; $('#cross').hidden = $('#place').hidden = true; $('#zoom').hidden = $('#found').hidden = false; }

// ---------- detail card
function open(html, modal) {
  modal = modal || tab !== 'map'; if (sheet.open && sheet.classList.contains('card') === modal) sheet.close();
  sheet.classList.toggle('card', !modal);
  body.innerHTML = '<button class="x" data-close aria-label="Close">Close</button>' + html; if (!sheet.open) modal ? sheet.showModal() : sheet.show(); sheet.scrollTop = 0;
}
let cur = null, photosOff = false;
const shot = i => typeof i.s === 'string' ? photosOff ? `<p><a href="${PHOTOS + encodeURIComponent(i.s)}" target="_blank" rel="noopener">Open the photo</a></p>` : `<figure class="shot"><img src="${PHOTOS + encodeURIComponent(i.s)}" crossorigin="anonymous" alt="Photo of the spot: ${esc(i.n)}" data-photo></figure>` : '';
function detail(id) {
  const own = Store.get('pin', id), i = IT[id]; if (!i && !own) return;
  if (i && (i.cat === 'story' || i.cat === 'side') && tab !== 'map') { if (sheet.open) sheet.close(); return openPage(id); }
  if (own) { open(`<h2>${esc(own.n)}</h2><p class="kick">My pin</p><div class="btns"><button class="go" data-pindone="${id}">${Store.get('done-pin', id) ? 'Mark as open' : 'Mark as done'}</button><button data-pindel="${id}">Delete pin</button></div>${notes(id)}`); cur = id; return photos(id); }
  const s = spotAny(i), C = CATS[i.cat], fav = Store.get('fav', id), cp = copies(i), g = goal(i), k = key(i);
  open(`<div class="kick">${C ? icon(C[1], color(i.cat)) : ''}<span>${C ? esc(C[0]) : esc(i.a)}${C && UNIQ[i.cat] && C[2] !== 'Services' ? ` <small>${num(cnt(i.cat))} of ${num(total(i.cat))}</small>` : ''}</span></div><h2>${esc(i.n)}</h2>
${shot(i.hint && cp[0] ? cp[0] : i)}${g ? `<p class="goal"><b>Goal</b> ${esc(g)}</p>` : ''}${gain(i) ? `<p class="goal"><b>You get</b> ${esc(gain(i))}</p>` : ''}${i.k ? `<p><span class="tag ${i.k}">${KIND[i.k]}</span>${esc(i.a)}</p>` : ''}
${i.cat === 'side' ? `<p>${esc(about(i))}</p><p><b>How it starts:</b> ${esc(i.start)}</p>` : ''}${i.t ? `<p class="txt">${esc(i.t)}</p>` : ''}${!i.k && i.a && i.cat !== 'side' ? `<p class="near">${i.p && !i.goal && !i.hint ? 'Near ' : ''}${esc(i.a)}${s && s.q ? '. The pin only marks the area' : ''}</p>` : ''}
${i.st && i.cat !== 'side' ? steps(i) : ''}${i.cat === 'side' && itemsOf(i).length ? `<h3 class="sub">Optional</h3>${itemsOf(i).map(itemRow).join('')}` : ''}
<div class="btns main"><button class="go" data-toggle="${id}" aria-pressed="${isDone(i)}">${isDone(i) ? '✓ ' : ''}${C && C[2] === 'Services' ? 'Visited' : 'Found / done'}</button><button data-fav="${id}" aria-pressed="${!!fav}">${fav ? '★' : '☆'} Favorite</button></div>
<div class="btns">${s && tab !== 'map' ? `<button data-map="${id}">Show on map</button>` : ''}${i.cat === 'side' ? `<button data-page="${id}">Open the guide</button>` : ''}${s && C && C[2] !== 'Story' ? `<button data-near="${id}">Next nearest</button>` : ''}${i.cat !== 'trophy' && i.cat !== 'chall' ? `<button data-place="${id}">${s && !s.q ? 'Move pin' : 'Set exact spot'}</button>` : ''}${s && s.own ? `<button data-unplace="${id}">Remove my pin</button>` : ''}</div>
${cp.length > 1 ? `<h3 class="sub">Also found here</h3><p>One copy is enough.</p><div class="btns">${cp.slice(0, 10).map((c, n) => `<button class="more" data-map="${c.id}" aria-pressed="${c.id === id}">${esc(c.a || 'Place ' + (n + 1))}</button>`).join('')}</div>` : ''}${notes(id)}`);
  cur = id; photos(id);
}
const notes = id => { const n = Store.get('note', id) || {}; return `<details class="notes" ${n.t || (n.p || []).length ? 'open' : ''}><summary><h3>My notes and screenshots</h3></summary><textarea id="note" data-note="${esc(id)}" aria-label="My notes" placeholder="Anything you want to remember">${esc(n.t || '')}</textarea><div class="pics" id="pics"></div><div class="btns"><button id="addpic">Add my screenshot</button></div><input id="picfile" type="file" accept="image/*" hidden></details>`; };
async function photos(id) {
  const n = Store.get('note', id) || {}, el = $('#pics'); if (!el) return; el.innerHTML = '';
  for (const a of n.p || []) { try { const b = await Pics.get(a); if (!b || !el.isConnected) continue; const f = document.createElement('figure'), im = new Image(); im.alt = 'My screenshot'; im.src = URL.createObjectURL(b); im.onload = () => URL.revokeObjectURL(im.src); f.append(im); f.insertAdjacentHTML('beforeend', `<button data-delpic="${esc(a)}">Delete</button>`); el.append(f); } catch (e) {} }
}
async function shrink(f) {
  const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode();
  const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k;
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('That image did not work')), 'image/jpeg', .82));
}
// ---------- search
let index = null;
function find() { open(`<h2>Search</h2><input id="q" type="search" placeholder="Mission, item, place, gun…" aria-label="Search" autocomplete="off"><div id="hits"></div>`, true); $('#q').focus(); hits(); }
function hits() {
  const q = flat($('#q').value).trim().split(/\s+/).filter(Boolean); if (!q.length) { $('#hits').innerHTML = '<p>Try “sniper”, “Hamlet”, “safe key lento” or “gold”.</p>'; return; }
  index = index || Object.values(IT).filter(i => UNIQ[i.cat].includes(i) || !i.g).map(i => [flat(i.n), flat([i.n, i.a, i.t, i.goal, i.start, i.lose, i.reward, gain(i), isMission(i) && about(i), i.type, (i.st || []).join(' '), CATS[i.cat]?.[0]].join(' ')), i]);
  const l = []; for (const [n, t, i] of index) if (q.every(w => t.includes(w))) l.push([(q.every(w => n.includes(w)) ? 0 : 2) + (['story', 'side', 'miss'].includes(i.cat) || NEED.has(i.cat) ? 0 : 1), i]);
  l.sort((a, b) => a[0] - b[0]);
  $('#hits').innerHTML = `<p>${num(l.length)} ${l.length === 1 ? 'result' : 'results'}${l.length > 60 ? ', showing the first 60' : ''}</p>` + l.slice(0, 60).map(([, i]) => i.hid && !isDone(i) ? '' : row(i, [CATS[i.cat]?.[0] || (i.cat === 'story' ? 'Main mission' : ''), i.a].filter(Boolean).join('. '))).join('');
}

// ---------- shell
const TABS = {map: ['Map', 'map'], missions: ['Missions', 'book-open', 'Missions', missions], miss: ['Missables', 'hourglass', 'Missables', miss], lists: ['Lists', 'list-checks', 'Lists', lists], home: ['100%', 'percent', 'Progress', home]};
let tab = 'map', scrolls = {};
function render() {
  $('#title').textContent = page ? 'Mission' : TABS[tab][2] || ''; $('#back').hidden = !page;
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, t]) => `<button data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}><i style="--i:url(icons/${t[1]}.svg)"></i>${t[0]}</button>`).join('');
  $('#mapview').hidden = tab !== 'map'; view.hidden = $('#top').hidden = tab === 'map';
  if (tab === 'map') { GameMap.size(); pins(); } else { view.innerHTML = page ? mission() : TABS[tab][3](); if (page) { cur = page; photos(page); } }
}
const hash = () => page ? 'm-' + page : tab;
function go(t, p = null) {
  if (!TABS[t]) t = 'map'; if (!page) scrolls[tab] = scrollY; if (placing && t !== 'map') endPlace(); if (sheet.open) sheet.close();
  if (t !== 'map') { showing = null; GameMap.select(null); } tab = t; page = p; render(); scrollTo(0, p ? 0 : scrolls[t] || 0); if (location.hash.slice(1) !== hash()) history[p ? 'pushState' : 'replaceState'](null, '', '#' + hash());
}
const openPage = id => go('missions', id);
function route() { const h = location.hash.slice(1); if (h.startsWith('m-') && IT[h.slice(2)]?.cat?.match(/^(story|side)$/)) { if (page !== h.slice(2)) go('missions', h.slice(2)); } else if (h !== hash()) go(h); }
const toast = s => { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); };
const save = (g, k, v) => { Store.set(g, k, v); if (Store.broken()) toast('This device did not save it. Is private browsing on?'); };
function refresh() { const y = scrollY; render(); if (tab !== 'map') scrollTo(0, y); }
Store.onChange(() => { if (Object.keys(IT).length && !sheet.open) refresh(); });
function mark(id, v) { const o = IT[id]?.cat === 'item' ? IT[id] : ITEM_OF[id]; (o ? [...o.link, o.id] : [id]).forEach(x => mark1(x, v)); } // the item last, because it looks at the others
function mark1(id, v) {
  const i = IT[id]; if (!i) return; save('done-' + i.cat, key(i), v ? 1 : null);
  if (!v && i.st) i.st.forEach((_, n) => Store.set('step', i.id + '.' + n, null));
  document.querySelectorAll('[data-row]').forEach(r => { const x = IT[r.dataset.row]; if (!x || x.cat !== i.cat || key(x) !== key(i)) return; r.classList.toggle('done', v); const c = r.querySelector('.tick'); if (c) c.checked = v; });
  document.querySelectorAll(`[data-cnt="${i.cat}"]`).forEach(e => e.textContent = `${cnt(i.cat)}/${total(i.cat)}`);
  if (tab === 'map') { pins(); }
  document.querySelectorAll(`[data-rcnt="${i.cat}"]`).forEach(e => e.textContent = rcount(e.dataset.r, i.cat));
  document.querySelectorAll('[data-rring]').forEach(e => e.innerHTML = rring(e.dataset.rring));
}
document.addEventListener('change', e => { const t = e.target, d = t.dataset;
  if (t.id === 'zone') { zone = t.value; saveMap(); recat(); if (zone) GameMap.fitPins(); return; }
  if (d.done) { mark(d.done, t.checked); if (tab === 'missions' && !sheet.open) page ? refresh() : setTimeout(refresh, 350); }
  if (d.step) { const i = IT[d.step]; if (isDone(i) && !t.checked) { mark(i.id, false); i.st.forEach((_, n) => n !== +d.n && Store.set('step', i.id + '.' + n, 1)); } else save('step', i.id + '.' + d.n, t.checked ? 1 : null);
    if (i.st.every((_, n) => stepOn(i, n)) && !isDone(i)) { mark(i.id, true); toast('All steps done'); } else if (tab === 'map') pins(); if (page) refresh(); else if (sheet.open) { const y = sheet.scrollTop; detail(i.id); sheet.scrollTop = y; } }
  if (t.id === 'coverfile' && t.files[0]) (async f => { try { const b = await shrink(f); await Pics.add('cover', b); if (cover) URL.revokeObjectURL(cover); cover = URL.createObjectURL(b); refresh(); toast('Picture saved'); } catch (x) { toast('That picture could not be used'); } })(t.files[0]);
  if (t.id === 'picfile' && t.files[0]) (async f => { const id = cur; try { const b = await shrink(f), a = 'p' + Date.now().toString(36); await Pics.add(a, b); const n = {...(Store.get('note', id) || {})}; n.p = [...(n.p || []), a]; save('note', id, n); if (cur === id) photos(id); toast('Screenshot saved'); } catch (x) { toast('The screenshot could not be saved'); } })(t.files[0]);
});
document.addEventListener('input', e => { const t = e.target; if (t.id === 'q') hits(); if (t.id === 'fq') { fq = flat(t.value).trim(); recat(); } if (t.dataset.note) { const id = t.dataset.note, n = {...(Store.get('note', id) || {})}; n.t = t.value; save('note', id, n.t || (n.p || []).length ? n : null); } });
document.addEventListener('error', e => { if (e.target.dataset && 'photo' in e.target.dataset) { const f = e.target.closest('figure'), u = e.target.src; f.outerHTML = `<p>${navigator.onLine ? `<a href="${esc(u)}" target="_blank" rel="noopener">Open the photo</a>` : 'The photo needs internet.'}</p>`; } }, true);
document.addEventListener('toggle', e => { const d = e.target.dataset; if (!d?.mem || !e.target.isConnected) return; const l = new Set(mem.get(d.mem, [])); e.target.open ? l.add(d.key) : l.delete(d.key); mem.set(d.mem, [...l]); if (d.lazy && e.target.open) { const z = e.target.querySelector('.lz'); if (!z.innerHTML) z.innerHTML = d.reg ? regBody(d.reg, d.lazy) : listBody(d.lazy); } }, true);
sheet.addEventListener('close', () => { if (sheet.open) return; cur = page; body.innerHTML = ''; if (tab === 'map') { showing = null; GameMap.select(null); pins(); } else refresh(); });
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
const sure = (b, d, s) => { if (d.sure) return true; d.sure = 1; b.textContent = s; return false; };
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tab) return go(d.tab); if ('close' in d) return sheet.close();
  if (d.open) { if (tab === 'map' && IT[d.open] && spotAny(IT[d.open])) return showOnMap(d.open); if (tab === 'map' && IT[d.open]?.cat === 'story') return openPage(d.open); return detail(d.open); }
  if (d.toggle) { const v = !isDone(IT[d.toggle]); mark(d.toggle, v); if (page) return refresh(); const y = sheet.scrollTop; detail(d.toggle); sheet.scrollTop = y; if (tab === 'map') { const p = IT[d.toggle], s = spotAny(p); if (s) GameMap.select({id: d.toggle, x: s.p[0], y: s.p[1], color: color(p.cat), icon: (CATS[p.cat] || CATS.miss)[1], done: v}); } return; }
  if (d.fav) { save('fav', d.fav, Store.get('fav', d.fav) ? null : 1); const o = !!Store.get('fav', d.fav); b.setAttribute('aria-pressed', o); b.textContent = (o ? '★' : '☆') + ' Favorite'; return; }
  if (d.near) return nextNear(d.near); if (d.page) return openPage(d.page);
  if (d.map) return showOnMap(d.map); if (d.place) return place(d.place, IT[d.place].n);
  if (d.unplace) { save('place', d.unplace, null); if (tab === 'map') pins(); return detail(d.unplace); }
  if (d.ch) { mem.set('ch', +d.ch === chapterNow().n ? 0 : +d.ch); return refresh(); }
  if (d.mf) { mem.set('mf', d.mf); return refresh(); }
  if (d.mshow) { const l = new Set(mem.get('mshow', [])); l.has(+d.mshow) ? l.delete(+d.mshow) : l.add(+d.mshow); mem.set('mshow', [...l]); return refresh(); }
  if (d.ms) { const r = REQS.find(x => x[0] === d.ms), n = +d.n, was = b.getAttribute('aria-pressed') === 'true'; if (r[8] === 'n') save('ms', `${r[0]}.${n}`, was ? null : 1); else r[7].forEach((_, j) => Store.set('ms', `${r[0]}.${j}`, j < n || (j === n && !was) ? 1 : null)); return refresh(); }
  if (d.chdone) { if (!sure(b, d, 'Tap again to confirm')) return; const c = CHAPTERS[d.chdone - 1]; for (let i = c.from; i <= c.to; i++) Store.set('done-story', 's' + i, 1); refresh(); return toast(`Chapter ${c.n} story marked as done`); }
  if (d.reveal) { const i = IT[d.reveal]; b.innerHTML = `<b>${esc(i.n)}</b><span>${esc(i.t)}</span>`; return; }
  if (d.list) { mem.set('lby', 'cat'); const l = new Set(mem.get('lopen', [])); l.add(d.list); mem.set('lopen', [...l]); mem.set('lneed', false); go('lists'); return document.querySelector(`[data-key="${d.list}"]`)?.scrollIntoView({block: 'start'}); }
  if (d.more) { more[d.more] = (more[d.more] || 60) + 100; b.closest('.lz').innerHTML = listBody(d.more); return; }
  if (d.showmap) { on = new Set([d.showmap]); sel = lsel[d.showmap] ? {[d.showmap]: lsel[d.showmap]} : {}; zone = ''; go('map'); saveMap(); return GameMap.fit(); }
  if (d.pre) { if (sheet.open) sheet.close(); on = new Set(PRE[d.pre]); sel = JSON.parse(JSON.stringify(QUICK[d.pre] || {})); saveMap(); return look(); }
  if (d.slot) { if (d.slot === slotNow().id) return; Store.note(pct()); Store.use(d.slot); refresh(); return toast(`Now using ${slotNow().n}`); }
  if (d.slotedit) { const s = Store.slots().find(x => x.id === d.slotedit); if (!s) return refresh(); return open(`<h2>${esc(s.n)}</h2><p><label for="slotname">Name</label></p><input id="slotname" maxlength="40" value="${esc(s.n)}"><div class="btns"><button class="go" data-slotname="${s.id}">Save name</button>${s.on ? '' : `<button data-slotdel="${s.id}">Delete playthrough</button>`}</div>${s.on ? '<p>This playthrough is in use. To delete it, switch to another one first.</p>' : '<p>Deleting removes its ticks, notes and pins for good.</p>'}`); }
  if (d.slotname) { Store.rename(d.slotname, $('#slotname').value.trim()); sheet.close(); return refresh(); }
  if (d.slotdel) { if (!sure(b, d, 'Tap again to delete for good')) return; const l = Store.remove(d.slotdel); sheet.close(); refresh(); toast('Playthrough deleted'); for (const a of l) await Pics.del(a).catch(() => {}); return; }
  if (d.lby) { mem.set('lby', d.lby); return refresh(); }
  if (d.rmap) { on = new Set(d.k ? [d.k] : regCats(d.rmap)); sel = {}; zone = 'r:' + d.rmap; go('map'); saveMap(); return GameMap.fitPins(); }
  if (d.strand) { on = new Set(['side']); sel = {side: [[d.strand]]}; zone = ''; go('map'); saveMap(); return GameMap.fitPins(); }
  if (d.sub) { const s = d.src === 'l' ? lsel : sel, k = d.sub, a = s[k] = (s[k] || []).slice(), n = +d.fn; for (let i = 0; i <= n; i++) a[i] = a[i] || []; a[n] = !d.l ? [] : a[n].includes(d.l) ? a[n].filter(x => x !== d.l) : [...a[n], d.l]; if (!chosen(k, s)) delete s[k]; if (d.src === 'l') { more[k] = 0; b.closest('.lz').innerHTML = listBody(k); return; } on.add(k); openCat.add(k); saveMap(); return recat(); }
  if (d.ocat) { openCat.has(d.ocat) ? openCat.delete(d.ocat) : openCat.add(d.ocat); return recat(); }
  if (d.f) { on.has(d.f) ? on.delete(d.f) : on.add(d.f); b.setAttribute('aria-pressed', on.has(d.f)); return saveMap(); }
  if (d.only) { on = new Set([d.only]); sel = sel[d.only] ? {[d.only]: sel[d.only]} : {}; saveMap(); sheet.close(); return look(); }
  if (d.fg) { const ks = Object.keys(CATS).filter(k => CATS[k][2] === d.fg), all = ks.every(k => on.has(k)); ks.forEach(k => all ? on.delete(k) : on.add(k)); saveMap(); return recat(); }
  if (d.fall) { on = new Set(d.fall === '1' ? Object.keys(CATS) : d.fall === '2' ? PRE['100%'] : []); saveMap(); return recat(); }
  if (d.pindone) { save('done-pin', d.pindone, Store.get('done-pin', d.pindone) ? null : 1); pins(); return detail(d.pindone); }
  if (d.pindel) { if (!sure(b, d, 'Tap again to delete')) return; save('pin', d.pindel, null); save('done-pin', d.pindel, null); sheet.close(); return pins(); }
  if (d.delpic) { if (!sure(b, d, 'Sure?')) return; const id = cur; try { await Pics.del(d.delpic); } catch (x) { return toast('Could not delete it'); } const n = {...(Store.get('note', id) || {})}; n.p = (n.p || []).filter(a => a !== d.delpic); save('note', id, n.t || n.p.length ? n : null); return photos(id); }
  switch (b.id) {
    case 'find': case 'mfind': return find(); case 'filters': return filters(); case 'nozone': zone = ''; return saveMap(); case 'reset': sel = {}; zone = ''; $('#zone').value = ''; saveMap(); return recat(); case 'hide': hide = !hide; return saveMap();
    case 'back': return go('missions'); case 'mopen': mem.set('mopen', !mem.get('mopen', true)); return refresh(); case 'lneed': mem.set('lneed', !mem.get('lneed', false)); return refresh();
    case 'zin': return GameMap.zoom(1.8); case 'zout': return GameMap.zoom(1 / 1.8);
    case 'addpin': return place('new', 'Move the map until the ring is on the spot');
    case 'placecancel': return endPlace();
    case 'placeok': { const [x, y] = GameMap.center(); if (placing === 'new') { endPlace(); open(`<h2>Name your pin</h2><input id="pinname" aria-label="Pin name" maxlength="80" placeholder="For example: hidden gun"><div class="btns"><button class="go" id="pinsave" data-x="${x}" data-y="${y}">Save pin</button></div>`, true); return $('#pinname').focus(); } const id = placing; save('place', id, [x, y]); endPlace(); pins(); showOnMap(id); return toast('Spot saved'); }
    case 'pinsave': { const n = $('#pinname').value.trim() || 'My pin'; save('pin', 'p' + Date.now().toString(36), {n, x: +d.x, y: +d.y}); on.add('pin'); sheet.close(); saveMap(); return toast('Pin saved'); }
    case 'newslot': Store.note(pct()); if (!Store.create()) return toast('This device could not save a new playthrough'); refresh(); return toast(`${slotNow().n} started`);
    case 'coverpick': return $('#coverfile').click();
    case 'coverdel': try { await Pics.del('cover'); } catch (x) { return toast('Could not remove it'); } if (cover) URL.revokeObjectURL(cover); cover = null; return refresh();
    case 'addpic': return $('#picfile').click();
    case 'getmap': {
      if (!('caches' in window)) return toast('This browser cannot store the map'); b.disabled = true; const say = s => { const e = $('#offtext'); if (e) e.textContent = s; };
      try { const q = await get('map/have.json'), l = [5, 6].flatMap(z => q[z].map(k => `map/${z}/${k}.jpg`)), c = await caches.open('map-fine-1'); let n = 0, bad = 0;
        const work = async () => { for (let u; (u = l.pop());) { try { if (!await c.match(u)) await c.add(u); } catch (x) { bad++; } if (++n % 10 === 0) say(`${n} of ${q[5].length + q[6].length} map squares loaded. Keep this page open.`); } };
        await Promise.all([1, 2, 3, 4, 5, 6].map(work)); say(bad ? `${bad} squares did not load. Tap again to get the rest.` : 'The whole sharp map is on this device.'); } catch (x) { say('That did not work. Check your connection and free space, then try again.'); }
      const g = $('#getmap'); if (g) g.disabled = false; return; }
    case 'copyb': { const t = Store.dump(); $('#bktext').value = t; try { await navigator.clipboard.writeText(t); toast('Backup copied'); } catch (x) { $('#bktext').select(); toast('Select the text and copy it'); } return; }
    case 'saveb': { const f = new File([Store.dump()], `leonida-100-${slotNow().n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'backup'}.json`, {type: 'application/json'}); if (navigator.canShare?.({files: [f]}) && navigator.maxTouchPoints) { try { await navigator.share({files: [f]}); } catch (x) {} return; } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); return; }
    case 'loadb': try { const n = Store.load($('#bktext').value); refresh(); return toast(`${n} entries loaded`); } catch (x) { return toast('That is not a valid backup'); }
  }
});
addEventListener('hashchange', route); addEventListener('popstate', route);
const get = u => fetch(u).then(r => { if (!r.ok) throw Error(r.status); return r.json(); });
Promise.all([get('data/map.json'), get('data/spots.json')]).then(([d, s]) => {
  build(d, s); PRE['Randy\'s cars'] = ['spawn', 'vreq']; QUICK['Randy\'s cars'] = {spawn: [[], randyList()], vreq: [['Randy']]}; PRE.Supercars = ['spawn', 'car']; QUICK.Diving = {under: facetAt('under', 'Kenton', 'Not part of Kenton\'s missions'), wear: facetAt('wear', 'Type', 'Scuba gear'), ...Object.fromEntries(['doubloon', 'meteor', 'flamingo', 'package', 'box', 'safe', 'card', 'weapon'].map(k => [k, facetAt(k, 'Place', 'Underwater')]))}; QUICK['Clothes and watches'] = {wear: [labelsAll('wear', 0).filter(l => !/^(Scuba gear|Changing bags)$/.test(l))], item: [['Clothing', 'Watch']]}; QUICK.Supercars = {spawn: [['Supercars']], car: [['Supercars']]}; const h = location.hash.slice(1); if (h.startsWith('m-') && /^(story|side)$/.test(IT[h.slice(2)]?.cat)) { tab = 'missions'; page = h.slice(2); } else tab = TABS[h] ? h : 'map';
  $('#load').hidden = true; render(); navigator.storage?.persist?.().catch(() => {});
}).catch(e => { $('#load').textContent = `The map data did not load (${e.message}). Check your connection and open the app again.`; });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
}

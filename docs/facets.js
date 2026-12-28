// Finer filters inside a category. Each facet turns a spot into one or more labels.
// Rules are read from top to bottom; the first match wins. Vehicle and event types are my own sorting by name.
window.FACETS = (() => {
  const first = (rules, rest) => i => { const s = i.n; for (const [l, r] of rules) if (r.test(s)) return [l]; return [rest]; };
  const line = (key, rest) => i => { const m = new RegExp('^' + key + ': ([^;\\n]*)', 'm').exec(i.t || ''); return [m ? m[1].split('. ')[0].trim().replace(/\.$/, '') : rest]; };
  const kind = map => i => [map[i.k] || i.k || 'Other'];
  const before = i => [i.n.split(' - ')[0]];
  const txt = i => i.n + '. ' + (i.t || '');
  const place = {n: 'Place', f: i => { const s = txt(i);
    if (/underwater|sunken|seabed|sea floor|dive|submerged|ship ?wreck|burg facility|under the water|bottom of the (sea|lake)/i.test(s)) return ['Underwater'];
    if (/\broofs?\b|rooftop|tower|billboard|antenna|\bmast\b|crane|silo\b|on top of/i.test(s)) return ['Roofs and towers'];
    if (/\bcave|tunnel|sewer|\bmine\b|bunker|underground/i.test(s)) return ['Caves and bunkers'];
    if (/garage|\bshed\b|barn|hangar|warehouse/i.test(s)) return ['Garages and sheds'];
    if (/inside|\broom\b|bedroom|bathroom|kitchen|toilet|office|upstairs|floor|house|apartment|motel|store|shop|building|trailer|cabin|shack/i.test(s)) return ['In or at buildings'];
    if (/boat|dock|pier|beach|jetty|yacht|island|shore|swamp|river|lake|float/i.test(s)) return ['Water and shore'];
    return [i.t ? 'Outdoors and other' : 'Place not described']; }};
  const guns = [
    ['Explosives and throwables', /molotov|sticky|grenade launcher|grenades|rocket|H-AT|GLR40|flashbang/i], ['Body armor', /^body armor/i],
    ['Melee', /\bbats?\b|batesaurio|hammer|wrench|shovel|spade|\bknife\b|cleaver|machete|golf|crowbar|knuckles|pipe\b|pool cue|blade|racket|whee disc|football/i],
    ['Fuel cans', /jerry can|gas can|^fuel/i],
    ['Sniper and hunting rifles', /sniper|laird|SMS-?01|SM-?69|SM-01|FF-SR|W-22|longarm|M350|hunting rifle/i],
    ['Shotguns', /shotgun|comshot|moreland|\bhobo\b|gorse|drifter|shortstraw|super400/i],
    ['Machine guns', /\bLMG\b/], ['SMGs', /\bSMG|vatra|W-10|VF5|type 9|DW-9/i],
    ['Assault and tactical rifles', /\b556\b|KZ-59|assault rifle|heathen|VF-G1|M306|TMR|W-14/i],
    ['Revolvers', /revolver|mustang|H&L|akulus|WCR-?1/i],
    ['Pistols', /pistol|nipper|1922|kalinga|\.50|\bES(9|18)\b|K17|\bDRX\b/i], ['Flare and spear guns', /flare|speargun/i], ['Several weapons', /gun nut house|stash|weapons|crates/i]];
  const vehicles = [
    ['Helicopters', /swift|supervolito|volatus|maverick|sparrow|buzzard|valkyrie|crake|helicopter|cargobob|iron mule/i],
    ['Planes', /mallard|millard|dodo|mammatus|streamer|duster|plane|shamal|nimbus|fighter jet|300-H/i],
    ['Boats and jet skis', /seashark|jet ski|airboat|predator|S23|kayak|^blade|speeder|squalo|\btao\b|speedboat|enchantress|seacab|cargo ship|rhode|clarion|torlan|\bboat\b/i],
    ['Police and military', /police|stockade|brigade|ridgway|^tanks|unmarked|enforcer|law & order/i],
    ['Bicycles', /scorcher|\bBMX\b|erode|crusher|walter|lombike|aerobike|bicycle/i],
    ['Motorcycles and scooters', /enduro|sanchez|manchez|cliffhanger|nightblade|sovereign|bobber|avarus|double-t|carbon rs|carbos rs|SFB|\bF[CR][RC]\b|ragno|boomazoom|lectro|esskey|calder/i],
    ['Quads, buggies and carts', /blazer|mer-can|bandito|buggy|injection|caddy|airtug/i],
    ['Supercars', /vitello|tempesta|infernus|zorrusso|thrax|emerus|furia|cheetah/i],
    ['Sports cars', /itali|\bRSX\b|carbonizzare|coquette|banshee|comet|neon|growler|elegy|jugular|paragon|cypher|sultan|vectre|mamba|FR36|penumbra|v-str|skyline|alvino|racing car|sentinel|futo/i],
    ['Vans, trucks and work', /youga|rumpo|speedo|burrito|transient|boxville|truck|\bbus\b|phantom|hauler|excavator|bulldozer|telehandler|tractor|journey|moocher|CR5013|dumper|rubble|spi?ritz|yankee|shifter|furrow/i],
    ['Pickups and off-road', /bison|bobcat|yosemite|rancher|walton|sandking|caracara|riata|kamacho|mesa|crawler|hellion|rebel|contender|marshall|swamp blaster|guardian|g[an]+r?ado|montagne|reclaimer|waste ?lander/i],
    ['SUVs and luxury', /toros|dubsta|jubilee|baller|cavalcade|granger|landstalker|astron|patriot|windsor|schafter|schafer|dorado|schutzen|PMP|apoc\b/i],
    ['Muscle cars and classics', /gauntlet|dominator|phoenix|ruiner|stallion|buccaneer|chino|vamos|tulip|impaler|deviant|vigero|hustler|manana|hermes|devanity|sungrazer|transgressor|parkland|kit car|buffalo|slamvan|picador|lowrider/i]];
  // The models Randy asks for in his supercar strand.
  const RANDY = [['Pegassi Vitello', /vitello/i], ['Pegassi Infernus \'96', /infernus/i], ['Ascot Paragon', /paragon/i], ['Piccia Furia', /furia/i], ['Pegassi Tempesta', /tempesta/i], ['Bravado Gauntlet Hellfire', /hellfire/i], ['Bravado Banshee', /banshee/i], ['Grotti Itali RSX', /itali rsx/i], ['Benefactor Dubsta', /dubsta/i], ['Buckingham Jubilee', /jubilee/i], ['Buckingham Windsor Drop', /windsor drop/i], ['Pegassi Toros', /toros/i], ['Ocelot Jugular', /jugular/i], ['Pfister Growler', /growler/i], ['Gallivanter Baller ST-D', /baller st/i], ['Invetero Coquette D10', /coquette d10/i], ['Granforma Zorrusso', /zorrusso/i], ['Truffade Thrax', /thrax/i], ['Declasse Mamba GT', /mamba gt/i]];
  const randy = {n: 'Randy\'s wish list', key: 'randy', rest: 'Not on his list', f: first(RANDY, 'Not on his list')};
  const drugs = [['Cocaine', /cocaine/i], ['Weed', /weed|cannabis/i], ['Pills and ecstasy', /pills|ecstasy|anabolic|adrenaline|antibiotic/i], ['Shrooms and acid', /shroom|acid|LSD/i], ['Crystal', /crystal/i], ['Purple Drank', /purple drank/i], ['Other drugs', /drugs?\b|narcotic|vape/i], ['Mailboxes', /mailbox/i], ['Cash and lockboxes', /cash|money|\$|lock ?box|loot box|wallet|clutch|rainy day/i], ['Jewelry', /jewel/i]];
  return {
    uweapon: [{n: 'Type', f: first(guns, 'Type not confirmed')}, {n: 'How you get it', f: i => { const s = txt(i); return [/sold|sale|purchas/i.test(s) ? 'Buy in a store' : /illegal operation|weapon case|robbery opportunity|warehouse/i.test(s) ? 'Gang operation' : /mission|reward|gift|gives you|chapter \d/i.test(s) ? 'Mission or reward' : 'Find it']; }}],
    weapon: [{n: 'Type', f: first(guns, 'Type not confirmed')}, place],
    spawn: [{n: 'Type', f: first(vehicles, 'Other cars')}, randy, {n: 'Version', f: i => [/wreck|stripped|scrap|poor condition/i.test(txt(i)) ? 'Wrecks' : /custom|livery|wrap\b|unique|modified|modded|one-off|reward|lifted|paint job|gold(en)?\b|barn find|special/i.test(txt(i)) ? 'Custom or special' : 'Standard']}],
    car: [{n: 'Type', f: first(vehicles, 'Other cars')}, {n: 'Set', f: line('Set', 'No set')}],
    vreq: [{n: 'Who asks', f: i => [/randy/i.test(i.n) ? 'Randy' : /moses/i.test(i.n) ? 'Moses' : 'Wyman']}],
    card: [{n: 'Set', f: i => [i.k === 'Nine1nine card' ? 'Nine1Nine Dancers' : (i.k === 'Collectible card' ? 'Set not named' : i.k || 'Set not named').replace(/ card$/, '').replace('Of', 'of').replace('Americas', 'America\'s').replace(/^Right Wing$/, 'Right Wing: America\'s Hero').replace(/^Ed Comics$/, 'Ed Comics Universe').replace('De Futbol', 'De Fútbol')]}, place],
    flamingo: [place], box: [place], package: [{n: 'Contents', f: i => { const l = drugs.filter(d => d[1].test(i.n)).map(d => d[0]); return l.length ? l : ['Other stashes']; }}, place],
    scoop: [{n: 'Type', f: first([['Crates', /crate/i], ['Containers', /container|scoop box/i]], 'Other')}, place], meteor: [place], doubloon: [place], safe: [{n: 'Code', f: i => [/\bcode/i.test(i.t || '') ? 'Code or hint known' : 'No code listed']}, place],
    kenton: [{n: 'Wreck', f: i => [i.wreck || 'Other spots']}], under: [{n: 'Type', f: first([['Wrecks', /wreck|submarine|boat|jet|galleon|helicopter|plane|yacht|vessel|señora|urca/i], ['Bones and carcasses', /carcass|bones/i]], 'Structures')}],
    playlist: [{n: 'Playlist', f: i => [i.n.replace(/ \d+$/, '')]}], ahol: [{n: 'Motif', f: first([['Armchairs', /armchair/i], ['Buckets', /bucket/i], ['Chairs', /chair/i], ['Cones', /cone/i], ['Containers', /container/i], ['Fridges', /fridge/i], ['Mattresses', /mattress/i], ['Pallets', /pall?et/i], ['Tires', /tire/i], ['TVs', /\bTVs?\b/], ['Wheels', /wheel/i]], 'Others')}],
    mag: [{n: 'Magazine', f: i => [i.title || 'Other']}], read: [{n: 'Type', f: first([['Logbooks', /log ?book/i], ['Brochures', /brochure/i]], 'Comics and magazines')}],
    watch: [{n: 'Brand', f: first([['B&G Ark Royal', /ark royal/i], ['Crowex', /crowex/i], ['Novak', /novak/i]], 'Other or not named')}],
    wear: [{n: 'Type', f: first([['Scuba gear', /scuba/i], ['Glasses', /glasses|aviator|shades|donnie's av/i], ['Hats, caps and helmets', /\bhat|\bcaps?\b|helmet/i], ['Masks', /mask|respirator/i], ['Shirts and tops', /shirt|tank top/i]], 'Other clothing')}],
    noflush: [{n: 'Type', f: first([['QR codes', /qr/i], ['Manhole tags', /manhole/i], ['Tags', /tag/i]], 'Flyers and places')}],
    stunt: [{n: 'Bonus challenge', f: i => { const s = (/Challenge: (.*)/.exec(i.t || '') || [])[1] || ''; return [/flip|spin|rotat/i.test(s) ? 'Flips and spins' : /partner/i.test(s) ? 'With your partner' : /chain/i.test(s) ? 'Chained jumps' : /wanted/i.test(s) ? 'With a wanted level' : /using|vehicle|driving/i.test(s) ? 'A certain vehicle' : 'Other']; }}],
    race: [{n: 'Series', f: before}], racech: [{n: 'Venue', f: before}], drone: [{n: 'Place', f: i => [String(i.a).split(', trial')[0]]}, {n: 'Trial', f: i => ['Trial ' + ((/trial (\d)/.exec(i.a) || [])[1] || '?')]}], rangeg: [{n: 'Range', f: i => [i.a]}], range: [{n: 'Range', f: i => [/rodgers/i.test(i.n) ? 'Rodgers Ranch' : 'Griffin']}], chall: [{n: 'Group', f: i => [i.a]}], arcade: [{n: 'Game', f: i => [i.n.replace(/ \d+$/, '')]}],
    fish: [{n: 'Fish', f: i => [i.n.replace('Hotspot - ', '').replace(/ \d+$/, '')]}],
    hunt: [{n: 'Animal', f: first([['Hunting spots', /hunting spot/i], ['Alligators and crocodiles', /alligator|gator|crocodile/i], ['Iguanas and reptiles', /iguana|python|turtle/i], ['Deer', /deer|buck|doe/i], ['Big cats', /panther|bobcat|tiger/i], ['Pets', /cat\)|maltese|poodle|tabby|tom\b|balinese|bengal|longhair/i], ['Birds', /duck|gull|pelican|owl|peacock|eagle/i], ['Sea animals', /whale|dolphin|manatee|karkinos/i]], 'Other mammals')}],
    get animal() { return this.hunt; },
    egg: [{n: 'Theme', f: first([['No Flushers', /flush|QR code/i], ['Vice City Portal', /portal/i], ['LPL substations', /substation|reactor/i], ['Skunk Ape and monsters', /skunk|bigfoot|monster|kraken|leviathan|kirk|mutant|mutated|giant|voice in/i], ['Aliens and conspiracies', /alien|ufo|spaceship|simulation|hollow earth|flat earth|clon|conspiracy|russo|bird/i], ['Ghosts and occult', /ghost|haunted|satan|possess|ritual|cult|tenebrae|wizard/i], ['Murder and crime scenes', /murder|killer|dead|bod(y|ies)|victim|torture|crime|kidnap|grave|blood|massacre|carcass|attack|splatter|evidence|hanging/i], ['Other games and films', /GTA|vercetti|scarface|montana|michael|grove street|saw |mario|breaking bad|red dead|arthur|turtles|jurassic|friday|toy versions|braithwaite|ulfs|ghostbusters/i], ['Adults only', /sex|porn|nud|dildo|BDSM|naked|pole dance|foot|content|glory|jerk/i], ['Wrecks and dive sites', /señora|urca|dive site|strait|wreck|underwater/i], ['Animals', /\b(cat|cats|dog|dogs|dog's|puma|leopard|frog|toad|tortoise|whale|crocodile|bear|cow|terrier|raccoon|python|platypus|flamingo)\b/i]], 'Other finds')}],
    event: [{n: 'Theme', f: first([['Dumpster Lawyer', /dumpster lawyer/i], ['Skunk Ape and monsters', /skunk|bigfoot|swamp (witch|monster)|witch|merman|effigy/i], ['Aliens and Bud', /alien|ufo|\bbud\b|satellite|x-files|abduction/i], ['Ghosts and rituals', /ghost|haunted|paranormal|satanic|ritual|scarlet/i], ['Missing tourists', /missing (person|tourist)/i], ['Police', /cops?\b|police|arrest|sobriety|traffic stop|drug bust|DUI|taser|swat|riot|raid|handcuff|breathalyzer|cuffs/i], ['Gangs and ambushes', /kolt|kingfisher|san4san|M7|guardia|final chapter|PTT|gang|biker|ambush|\bMC\b|drive-by|execution|hitman|sniper|assassin/i], ['Drugs and deals', /drug|cocaine|dealer|deal\b|smuggl|kitty|stash|pill|plane drop|loot exchange/i], ['Robberies and theft', /robb|theft|thie|carjack|car jack|mugg|steal|hold-up|stick-up|burgl|heist|bag\b/i], ['Animals', /bear|gator|crocodile|snake|dog|panther|tiger|cow\b|tootsie|whale|bucks|goose|iguana|raccoon|cat\b|goat|poodle|flamingo|bobcat|fox|chicken|parrot|boar|eagle/i], ['Crashes and breakdowns', /crash|accident|broken|broke|stuck|fire|plane|rollover|burning|wreck|mudslider|explosion/i], ['Contests and challenges', /race|contest|challenge|target practice|shooting|bridge jump|jump|rally|donuts/i], ['Influencers and VR', /influenc|stream|VR|content creator|finbuster|brofile/i], ['Rides and help', /ride|help|give|couch|sofa|locked out|looking for|save|rescue|free the/i], ['Beggars and cigarettes', /cigarette|homeless|vagrant|junkie|beggar|meth|crackhead|asks? for|asking/i], ['Neighbors and gossip', /zach|vicki|linda|shaneese|celine|mandy|bert|shirley|conversation|gossip/i]], 'Odd encounters')}],
    gang: [{n: 'Gang', f: line('Gang', 'Not listed')}], bank: [{n: 'Vault', f: i => [i.vault ? 'With a vault' : 'No vault']}, {n: 'Bank', f: first([['Fleeca', /fleeca/i], ['Lombank', /lombank/i], ['Shorefront', /shorefront/i]], 'Others')}], smash: [{n: 'Type', f: first([['Pawn shops', /pawn|empen|empeno|fast cash/i]], 'Jewelers and boutiques')}],
    store: [{n: 'Type', f: kind({})}], food: [{n: 'Type', f: kind({'Cafe Takeout': 'Café and takeout'})}], street: [{n: 'Type', f: first([['Ice cream and slush', /ice|slush|creamery/i], ['Juice and coffee', /juice|coffee|squeeze|pear/i], ['Produce', /produce|fruit|market/i], ['Snacks', /peanut|nut|refresh/i]], 'Hot food and others')}],
    clothes: [{n: 'Type', f: i => [i.k === 'Shoe shop' ? 'Shoes' : 'Clothes']}, {n: 'Style', f: line('Style', 'Not listed')}], mod: [{n: 'Specialty', f: line('Specialty', 'Not listed')}],
    ...Object.fromEntries(['air', 'gas', 'bus', 'civic', 'hair', 'spray', 'rental', 'shop', 'garage', 'bar'].map(k => [k, [{n: 'Type', f: kind({})}]])),
    side: [{n: 'Strand', f: i => [i.s.s]}], miss: [{n: 'Chapter', f: i => ['Chapter ' + i.ch]}, {n: 'How urgent', f: i => [{gone: 'Missable', later: 'Second chance', tip: 'Good to know'}[i.k]]}], sidespot: [{n: 'Mission', f: i => [i.n.replace(/ \(.*| \d+$/g, '')]}], sight: [place]
  };
})();

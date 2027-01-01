'use strict';

// Mode Nekat: denah, barang, penjaga, dan target dibuat acak tiap malam, makin lama makin susah.
// Tiap denah dicoba dulu oleh planEscape. Yang tidak bisa diselesaikan tanpa kena senter dibuang.

const COLS = 20, ROWS = 13;
const START_LIVES = 3;
const MAX_LIVES = 5;
const BONUS_EVERY = 3; // malam ke-3, 6, 9, ... ada tantangan berhadiah nyawa

// song = urutan di LEVEL_SONGS
const PLACES = [
  { name: 'Kos', song: 0 },
  { name: 'Kontrakan', song: 1, colors: { floor: ['#5a3a26', '#624029'], petal: ['#6d4930', '#755035'], wall: '#d9d2b4', front: '#7d8a5c', base: '#566040' } },
  { name: 'Rusun', song: 2, colors: { floor: ['#34405c', '#394665'], petal: ['#435174', '#48577c'], wall: '#c3ccd6', front: '#71839a', base: '#4d5c70' } },
  { name: 'Losmen', song: 0, colors: { floor: ['#57273a', '#5f2b40'], petal: ['#6c344b', '#743951'], wall: '#efd0ac', front: '#a85f45', base: '#78402d' } },
  { name: 'Asrama', song: 1, colors: { floor: ['#2f4a2c', '#345231'], petal: ['#3f5f3a', '#446740'], wall: '#ead9a0', front: '#4f8a80', base: '#35625b' } },
];
const PLACE_NAMES = ['Mawar', 'Kenanga', 'Dahlia', 'Cempaka', 'Flamboyan', 'Teratai', 'Bougenville', 'Seroja', 'Kemuning', 'Sakura', 'Tulip', 'Wijaya Kusuma'];
const OWNERS = {
  ibu: ['Bu Tuti', 'Bu Endang', 'Bu Yanti', 'Bu Sri', 'Bu Lilis', 'Bu Wati'],
  bapak: ['Pak Bambang', 'Pak Joko', 'Pak Asep', 'Pak Slamet', 'Pak Dedi', 'Pak Udin'],
};

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];
function shuffle(list) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}
const around = ({ c, r }) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dc, dr]) => ({ c: c + dc, r: r + dr }));

// ---------- Ruangan ----------

// Belah kotak jadi kamar-kamar dengan tembok di antaranya. Kamar terkecil 3 x 3.
function splitRooms(box) {
  const canCols = box.w >= 7, canRows = box.h >= 7;
  if (!(canCols || canRows) || (box.w * box.h <= 24 && Math.random() < 0.3)) return [box];
  if (canCols && (!canRows || Math.random() < box.w / (box.w + box.h * 1.5))) {
    const w = randomInt(3, box.w - 4);
    return [...splitRooms({ ...box, w }), ...splitRooms({ ...box, c: box.c + w + 1, w: box.w - w - 1 })];
  }
  const h = randomInt(3, box.h - 4);
  return [...splitRooms({ ...box, h }), ...splitRooms({ ...box, r: box.r + h + 1, h: box.h - h - 1 })];
}

// Lorong dulu, sisanya kamar. Lorong boleh terdiri dari beberapa kotak.
function pickLayout() {
  const style = pickRandom(['mendatar', 'tegak', 'keliling', 'kamar']);
  if (style === 'mendatar') {
    const r = randomInt(5, 6);
    return { hall: [{ c: 1, r, w: 18, h: 2 }], rooms: [...splitRooms({ c: 1, r: 1, w: 18, h: r - 2 }), ...splitRooms({ c: 1, r: r + 3, w: 18, h: 9 - r })] };
  }
  if (style === 'tegak') {
    const c = randomInt(7, 11);
    return { hall: [{ c, r: 1, w: 2, h: 11 }], rooms: [...splitRooms({ c: 1, r: 1, w: c - 2, h: 11 }), ...splitRooms({ c: c + 3, r: 1, w: 16 - c, h: 11 })] };
  }
  if (style === 'keliling') {
    return {
      hall: [{ c: 1, r: 1, w: 18, h: 1 }, { c: 1, r: 11, w: 18, h: 1 }, { c: 1, r: 1, w: 1, h: 11 }, { c: 18, r: 1, w: 1, h: 11 }],
      rooms: splitRooms({ c: 3, r: 3, w: 14, h: 7 }),
    };
  }
  return { hall: [], rooms: splitRooms({ c: 1, r: 1, w: 18, h: 11 }) };
}

// Jarak jalan kaki dari satu petak ke semua petak lantai (-1 = tidak sampai)
function walkDistances(map, from) {
  const far = map.map((row) => row.map(() => -1));
  far[from.r][from.c] = 0;
  const queue = [from];
  for (const spot of queue) {
    for (const next of around(spot)) {
      if (map[next.r]?.[next.c] !== '.' || far[next.r][next.c] >= 0) continue;
      far[next.r][next.c] = far[spot.r][spot.c] + 1;
      queue.push(next);
    }
  }
  return far;
}

const floorSpots = (map) => map.flatMap((row, r) => row.flatMap((ch, c) => (ch === '.' ? [{ c, r }] : [])));

function isConnected(map) {
  const spots = floorSpots(map);
  const far = walkDistances(map, spots[0]);
  return spots.every(({ c, r }) => far[r][c] >= 0);
}

// Semua ruangan pasti tersambung, ditambah beberapa pintu lebih supaya ada jalan memutar.
function openDoors(map, areas) {
  const areaAt = (c, r) => areas.findIndex((boxes) => boxes.some((b) => c >= b.c && c < b.c + b.w && r >= b.r && r < b.r + b.h));
  const walls = new Map(); // "a-b": tembok yang memisahkan ruangan a dan b
  for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) {
    if (map[r][c] !== '#') continue;
    for (const [a, b] of [[areaAt(c - 1, r), areaAt(c + 1, r)], [areaAt(c, r - 1), areaAt(c, r + 1)]]) {
      if (a < 0 || b < 0 || a === b) continue;
      const key = `${Math.min(a, b)}-${Math.max(a, b)}`;
      walls.set(key, [...(walls.get(key) ?? []), { c, r }]);
    }
  }
  const group = areas.map((_, i) => i);
  const doors = [];
  // Ruangan 0 = lorong, didahulukan
  const pairs = shuffle([...walls]).sort(([a], [b]) => b.startsWith('0-') - a.startsWith('0-'));
  for (const [key, spots] of pairs) {
    const [a, b] = key.split('-').map(Number);
    const needed = group[a] !== group[b];
    if (!needed && Math.random() > 0.4) continue;
    const old = group[b];
    group.forEach((g, i) => { if (g === old) group[i] = group[a]; });
    const door = pickRandom(spots);
    map[door.r][door.c] = '.';
    doors.push(door);
  }
  return doors;
}

// Gerbang dua petak di tembok luar: bawah, kiri, atau kanan. Atas tidak, karena ketutup baris info.
function placeGate(map) {
  const options = [];
  for (let c = 1; c < COLS - 2; c++) options.push([{ c, r: ROWS - 1 }, { c: c + 1, r: ROWS - 1 }]);
  for (let r = 2; r < ROWS - 2; r++) for (const c of [0, COLS - 1]) options.push([{ c, r }, { c, r: r + 1 }]);
  const inside = ({ c, r }) => ({ c: Math.min(COLS - 2, Math.max(1, c)), r: Math.min(ROWS - 2, r) });
  const gate = pickRandom(options.filter((pair) => pair.map(inside).every(({ c, r }) => map[r][c] === '.')));
  for (const { c, r } of gate) map[r][c] = 'G';
  return gate.map(inside);
}

// Tiap kamar paling banyak satu kasur, satu meja, dan satu lemari, semuanya menempel tembok.
// Ruangan terbesar jadi ruang makan: satu meja di tengah. Perabot tidak boleh menutup pintu atau memutus jalan.
function furnish(map, rooms, reserved, lockers) {
  const isWall = (c, r) => map[r][c] === '#';
  // rate memberi nilai tiap tempat: makin besar makin cocok, 0 = tidak boleh
  const put = (room, ch, rate) => {
    const w = ch === 'K' || ch === 'M' ? 2 : 1;
    const options = [];
    for (let r = room.r; r < room.r + room.h; r++) for (let c = room.c; c <= room.c + room.w - w; c++) {
      const spots = Array.from({ length: w }, (_, i) => ({ c: c + i, r }));
      if (!spots.every((s) => map[s.r][s.c] === '.' && !reserved.has(`${s.c},${s.r}`))) continue;
      const score = rate(c, r);
      if (score) options.push({ spots, score });
    }
    for (const { spots } of shuffle(options).sort((a, b) => b.score - a.score)) {
      for (const { c, r } of spots) map[r][c] = ch;
      if (isConnected(map)) return spots[0];
      for (const { c, r } of spots) map[r][c] = '.';
    }
    return null;
  };
  const atCorner = (c, r) => (isWall(c, r - 1) || isWall(c, r + 1)) && (isWall(c - 1, r) || isWall(c + 1, r));
  const putLocker = (room) => {
    const spot = put(room, 'L', (c, r) => isWall(c, r - 1) && map[r + 1][c] === '.');
    if (spot) reserved.add(`${spot.c},${spot.r + 1}`); // depan pintunya dikosongkan
    return spot !== null;
  };

  const [dining, ...bedrooms] = [...rooms].sort((a, b) => b.w * b.h - a.w * a.h);
  const middle = { c: dining.c + dining.w / 2 - 1, r: dining.r + (dining.h - 1) / 2 };
  put(dining, 'M', (c, r) => 1 / (1 + Math.abs(c - middle.c) + Math.abs(r - middle.r)));
  for (const room of shuffle(bedrooms)) {
    // Kasur di pojok, bantalnya menempel tembok kiri kalau bisa
    put(room, 'K', (c, r) => (isWall(c, r - 1) || isWall(c, r + 1) ? 1 : 0) + (isWall(c - 1, r) ? 2 : 0) + (isWall(c + 2, r) ? 1 : 0));
    if (lockers > 0 && putLocker(room)) lockers--;
    if (room.w * room.h >= 12) put(room, 'M', (c, r) => (isWall(c, r - 1) && isWall(c + 1, r - 1) ? 1 : 0));
  }
  if (lockers > 0) putLocker(dining);
  for (const room of rooms) if (room === dining || Math.random() < 0.4) put(room, 'T', (c, r) => (atCorner(c, r) ? 1 : 0));
}

// ---------- Isi satu malam ----------

function makeGoal(night, before) {
  const size = Math.min(7, 3 + Math.floor(night / 2.5));
  const type = night === 1 ? 'semua' : pickRandom(['semua', 'bebas', 'urut'].filter((t) => t !== before));
  if (type === 'bebas') return { type, count: Math.min(7, size + 2), need: Math.min(5, size) };
  const count = type === 'urut' ? Math.min(5, size) : size;
  return { type, count, need: count };
}

function makeNight(night, before) {
  const hard = Math.min(1, (night - 1) / 14); // 0 di malam pertama, 1 mulai malam ke-15
  const guardCount = night < 3 ? 1 : night < 8 ? 2 : 3;
  const bonus = night % BONUS_EVERY === 0 ? pickRandom(['senyap', 'tanpa lemari', 'cepat']) : null;
  for (let attempt = 0; ; attempt++) {
    // Kalau susah ketemu denah yang adil, penjaganya dikurangi
    const made = tryNight(night, hard, Math.max(1, guardCount - Math.floor(attempt / 40)), makeGoal(night, before), bonus);
    if (made) return made;
  }
}

function tryNight(night, hard, guardCount, goal, bonus) {
  const { hall, rooms } = pickLayout();
  const map = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
  for (const b of [...hall, ...rooms]) for (let r = b.r; r < b.r + b.h; r++) for (let c = b.c; c < b.c + b.w; c++) map[r][c] = '.';
  const doors = openDoors(map, [hall, ...rooms.map((room) => [room])].filter((boxes) => boxes.length));
  const exits = placeGate(map);
  const reserved = new Set([...doors, ...doors.flatMap(around), ...exits].map(({ c, r }) => `${c},${r}`));
  furnish(map, rooms, reserved, Math.round(6 - hard * 2));

  // Mulai jauh dari gerbang
  const free = floorSpots(map).filter(({ c, r }) => !reserved.has(`${c},${r}`));
  const fromGate = walkDistances(map, exits[0]);
  const farFirst = [...free].sort((a, b) => fromGate[b.r][b.c] - fromGate[a.r][a.c]);
  const start = pickRandom(farFirst.slice(0, Math.ceil(free.length / 4)));
  const fromStart = walkDistances(map, start);
  const open = free.filter(({ c, r }) => fromStart[r][c] >= 5);

  // Ambil beberapa petak yang saling berjauhan
  const taken = [];
  const spread = (count, minFromStart) => {
    const chosen = [];
    while (chosen.length < count) {
      const options = shuffle(open.filter((s) => !taken.includes(s) && fromStart[s.r][s.c] >= minFromStart)).slice(0, 6);
      if (!options.length) return null;
      const gap = (s) => Math.min(99, ...chosen.map((o) => Math.abs(o.c - s.c) + Math.abs(o.r - s.r)));
      const best = options.reduce((a, b) => (gap(b) > gap(a) ? b : a));
      chosen.push(best);
      taken.push(best);
    }
    return chosen;
  };
  const itemSpots = spread(goal.count, 5);
  if (!itemSpots) return null;
  for (const { c, r } of itemSpots) map[r][c] = '*';

  const names = shuffle(Object.keys(ITEM_ART)).slice(0, goal.count);
  const keys = [...'123456789abcdef'];
  const owners = { ibu: shuffle(OWNERS.ibu), bapak: shuffle(OWNERS.bapak) };
  const guards = [];
  for (let i = 0; i < guardCount; i++) {
    const spots = spread(randomInt(3, 4), 7);
    if (!spots) return null;
    const route = spots.map(({ c, r }) => (map[r][c] = keys.shift())).join('');
    const look = i === 0 ? 'ibu' : i === 1 ? 'bapak' : pickRandom(['ibu', 'bapak']);
    guards.push({ look, name: owners[look].pop(), route, start: 0, walk: 70 + hard * 30 + randomInt(-6, 6), run: 120 + hard * 20 + randomInt(-3, 3) });
  }
  map[start.r][start.c] = 'P';

  const place = pickRandom(PLACES);
  const made = {
    name: `${place.name} ${pickRandom(PLACE_NAMES)}`, colors: place.colors, song: place.song,
    map: map.map((row) => row.join('')), items: names, guards, seconds: 90,
    goal: goal.type, need: goal.need, order: goal.type === 'urut' ? shuffle(names) : null, bonus,
  };
  const plan = planEscape(made, bonus !== 'tanpa lemari');
  if (!plan || plan.seconds < SHORTEST_PLAN) return null;
  // Waktunya ikut panjang rute aman, longgar di awal dan makin mepet
  made.seconds = Math.ceil((plan.seconds * (2.6 - hard * 0.8) + 8) / 5) * 5;
  if (bonus === 'cepat') made.spare = Math.floor((made.seconds - plan.seconds * 1.5) / 5) * 5;
  return made;
}

// ---------- Pencari jalan: bukti denahnya bisa diselesaikan tanpa pernah kena senter ----------

const PLAN_STEP = TILE / PLAYER_SPEED; // lama jalan satu petak
const PLAN_STEPS = 190; // rute aman paling lama sekitar 50 detik
const SHORTEST_PLAN = 12; // detik. Di bawah ini denahnya kegampangan

function planEscape(target, useLockers) {
  const keep = [level, grid, player, guards, items, timeLeft, result, caughtBy];
  const plan = searchEscape(target, useLockers);
  [level, grid, player, guards, items, timeLeft, result, caughtBy] = keep;
  return plan;
}

function searchEscape(target, useLockers) {
  loadLevel(target);
  const start = tileOf(player);
  const spots = items.map(tileOf);
  const map = grid;
  player.hidden = true; // penjaga patroli biasa selama pemain tidak terlihat

  // watched[t] = petak yang sempat kena senter selama langkah ke-t. Dihitung seperlunya saja.
  const watched = [markWatched(new Uint8Array(COLS * ROWS))];
  const watchedAt = (t) => {
    while (watched.length <= t) {
      const seen = new Uint8Array(COLS * ROWS);
      for (let i = 1; i <= 16; i++) { // 16 kali per langkah = 60 kali per detik, sama dengan gamenya
        for (const guard of guards) updateGuard(guard, PLAN_STEP / 16);
        if (i % 4 === 0) markWatched(seen);
      }
      watched.push(seen);
    }
    return watched[t];
  };
  // Dianggap bahaya juga satu langkah sebelum dan sesudahnya, supaya telat sedikit masih aman
  const danger = (t, i) => (t > 0 && watchedAt(t - 1)[i]) || watchedAt(t)[i] || watchedAt(t + 1)[i];
  const indexOf = ({ c, r }) => r * COLS + c;
  for (let t = 0; t < 8; t++) if (danger(t, indexOf(start))) return null; // dua detik pertama harus aman

  let now = { i: indexOf(start), t: 0 };
  const path = [now.i];
  const go = (goals) => {
    const came = [new Map([[now.i, null]])];
    for (let t = now.t + 1; t <= PLAN_STEPS; t++) {
      const layer = new Map();
      for (const i of came.at(-1).keys()) {
        for (const n of [i, i + 1, i - 1, i + COLS, i - COLS]) {
          const ch = map[Math.floor(n / COLS)]?.[n % COLS];
          if (layer.has(n) || !(ch === '.' || (ch === 'L' && useLockers) || (ch === 'G' && goals.includes(n)))) continue;
          if (danger(t, n) && !(ch === 'L' && n === i)) continue; // di dalam lemari aman
          layer.set(n, i);
        }
      }
      if (!layer.size) return false;
      came.push(layer);
      const found = goals.find((n) => layer.has(n));
      if (found === undefined) continue;
      const steps = [];
      for (let k = came.length - 1, i = found; k > 0; i = came[k].get(i), k--) steps.unshift(i);
      path.push(...steps);
      now = { i: found, t };
      return true;
    }
    return false;
  };

  let left = spots.map(indexOf);
  for (let n = target.need ?? left.length; n > 0; n--) {
    if (!go(target.order ? [left[0]] : left)) return null;
    left = left.filter((i) => i !== now.i);
  }
  const gate = map.flatMap((row, r) => row.flatMap((ch, c) => (ch === 'G' ? [r * COLS + c] : [])));
  return go(gate) ? { seconds: now.t * PLAN_STEP, path } : null;
}

// Tandai petak yang sedang kena senter atau terlalu dekat dengan penjaga
function markWatched(seen) {
  for (const guard of guards) {
    const here = tileOf(guard);
    for (let r = Math.max(0, here.r - 5); r <= Math.min(ROWS - 1, here.r + 5); r++) for (let c = Math.max(0, here.c - 5); c <= Math.min(COLS - 1, here.c + 5); c++) {
      if (seen[r * COLS + c] || grid[r][c] === '#') continue;
      const dx = (c + 0.5) * TILE - guard.x, dy = (r + 0.5) * TILE - guard.y;
      const distance = Math.hypot(dx, dy);
      if (distance > VIEW_DISTANCE + BODY) continue;
      const angle = Math.atan2(dy, dx);
      // Sinar yang nyaris lolos di ujung tembok juga dihitung kena
      const lit = () => Math.abs(angleGap(angle, guard.angle)) < VIEW_ANGLE + 0.1
        && [0, 0.06, -0.06].some((shift) => rayLength(guard.x, guard.y, angle + shift, distance) >= distance);
      if (distance < TILE * 1.3 || lit()) seen[r * COLS + c] = 1;
    }
  }
  return seen;
}

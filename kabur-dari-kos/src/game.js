'use strict';

// Aturan main. Tidak menggambar dan tidak menyentuh halaman.

const TILE = 40;
const PLAYER_SPEED = 150;
const BODY = 11;        // setengah lebar badan pemain
const PICK_DISTANCE = 26;
const CATCH_DISTANCE = 24;
const VIEW_DISTANCE = 190;
const VIEW_ANGLE = 0.6; // setengah lebar cahaya senter, radian
const NOTICE_TIME = 0.35; // lama terlihat sebelum dikejar
const SEARCH_TIME = 2.5;
const WAIT_TIME = 0.8;
const TURN_SPEED = 7;
const SOLID = '#KMT';

const GUARD_NAMES = { ibu: 'Bu Ratmi', bapak: 'Pak Ratmi' };

let level, grid, player, guards, items, timeLeft;
let result = null; // null selama main, lalu 'menang' | 'ketahuan' | 'telat'
let caughtBy = null;

function loadLevel(next) {
  level = next;
  const points = {};
  items = [];
  grid = level.map.map((row, r) => [...row].map((ch, c) => {
    if ('#KMTLG.'.includes(ch)) return ch;
    const spot = { x: (c + 0.5) * TILE, y: (r + 0.5) * TILE };
    if (ch === 'P') player = { ...spot, face: 1, moving: false, steps: 0, hidden: false };
    else if (ch === '*') items.push({ ...spot, name: level.items[items.length], taken: false });
    else points[ch] = { c, r };
    return '.';
  }));
  if (level.order) items.sort((a, b) => level.order.indexOf(a.name) - level.order.indexOf(b.name));
  guards = level.guards.map((g) => {
    const route = [...g.route].map((key) => points[key]);
    const from = route[g.start];
    return {
      look: g.look, name: g.name ?? GUARD_NAMES[g.look], walk: g.walk, run: g.run, route,
      next: g.start, x: (from.c + 0.5) * TILE, y: (from.r + 0.5) * TILE,
      angle: 0, mode: 'wait', timer: WAIT_TIME, notice: 0, path: [], goal: null, steps: 0,
    };
  });
  timeLeft = level.seconds;
  result = null;
  caughtBy = null;
}

// ---------- Denah ----------

const tileAt = (x, y) => grid[Math.floor(y / TILE)]?.[Math.floor(x / TILE)] ?? '#';
const tileOf = (who) => ({ c: Math.floor(who.x / TILE), r: Math.floor(who.y / TILE) });
// Mode Nekat bisa minta sebagian saja (need) atau harus berurutan (order)
const countTaken = () => items.filter((item) => item.taken).length;
const allTaken = () => countTaken() >= (level.need ?? items.length);
const canTake = (item) => !level.order || item === items.find((other) => !other.taken);

function isBlocked(x, y) {
  for (const [dx, dy] of [[-BODY, -BODY], [BODY, -BODY], [-BODY, BODY], [BODY, BODY]]) {
    const ch = tileAt(x + dx, y + dy);
    if (SOLID.includes(ch) || (ch === 'G' && !allTaken())) return true;
  }
  return false;
}

// Dinding menghalangi pandangan. Perabot tidak, karena lebih pendek dari orang.
function rayLength(x, y, angle, max) {
  for (let d = 0; d < max; d += 4) {
    if ('#G'.includes(tileAt(x + Math.cos(angle) * d, y + Math.sin(angle) * d))) return d;
  }
  return max;
}

// Jalur terpendek antar petak (BFS). Lemari cuma dilewati kalau memang tujuannya.
function findPath(from, to) {
  const key = (c, r) => r * grid[0].length + c;
  const came = new Map([[key(from.c, from.r), null]]);
  const queue = [from];
  for (const spot of queue) {
    if (spot.c === to.c && spot.r === to.r) {
      const path = [];
      for (let s = spot; s; s = came.get(key(s.c, s.r))) path.unshift(s);
      return path;
    }
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const c = spot.c + dc, r = spot.r + dr;
      const isGoal = c === to.c && r === to.r;
      if (came.has(key(c, r)) || !(grid[r][c] === '.' || (isGoal && grid[r][c] === 'L'))) continue;
      came.set(key(c, r), spot);
      queue.push({ c, r });
    }
  }
  return [];
}

// ---------- Pemain ----------

function movePlayer(dx, dy, dt) {
  const size = Math.hypot(dx, dy);
  player.moving = size > 0;
  if (!size) return;
  const step = PLAYER_SPEED * dt / Math.max(1, size);
  if (dx) player.face = Math.sign(dx);
  player.steps += dt;

  const freeX = !isBlocked(player.x + dx * step, player.y);
  if (freeX) player.x += dx * step;
  const freeY = !isBlocked(player.x, player.y + dy * step);
  if (freeY) player.y += dy * step;

  // Kesangkut kusen pintu: geser pelan ke tengah petak supaya bisa lewat.
  const here = tileOf(player);
  const slide = (center, now) => Math.max(-step, Math.min(step, center - now));
  if (dx && !dy && !freeX && !isBlocked(player.x + dx * step, (here.r + 0.5) * TILE)) player.y += slide((here.r + 0.5) * TILE, player.y);
  if (dy && !dx && !freeY && !isBlocked((here.c + 0.5) * TILE, player.y + dy * step)) player.x += slide((here.c + 0.5) * TILE, player.x);
}

// ---------- Penjaga ----------

const angleGap = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

function canSee(guard) {
  if (player.hidden) return false;
  const dx = player.x - guard.x, dy = player.y - guard.y;
  const distance = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  return distance < VIEW_DISTANCE
    && Math.abs(angleGap(angle, guard.angle)) < VIEW_ANGLE
    && rayLength(guard.x, guard.y, angle, distance) >= distance;
}

function turnTo(guard, angle, dt) {
  const gap = angleGap(angle, guard.angle);
  guard.angle += Math.max(-TURN_SPEED * dt, Math.min(TURN_SPEED * dt, gap));
}

// Jalan ke petak tujuan. Mengembalikan true kalau sudah sampai.
function walkTo(guard, goal, speed, dt) {
  if (!guard.goal || guard.goal.c !== goal.c || guard.goal.r !== goal.r) {
    guard.goal = goal;
    guard.path = findPath(tileOf(guard), goal);
    // Kalau sudah segaris dengan petak berikutnya, jangan balik dulu ke tengah petak.
    const [here, ahead] = guard.path;
    if (ahead) {
      const off = ahead.c === here.c ? guard.x - (here.c + 0.5) * TILE : guard.y - (here.r + 0.5) * TILE;
      if (Math.abs(off) < 1) guard.path.shift();
    }
  }
  let left = speed * dt;
  while (left > 0 && guard.path.length) {
    const x = (guard.path[0].c + 0.5) * TILE, y = (guard.path[0].r + 0.5) * TILE;
    const distance = Math.hypot(x - guard.x, y - guard.y);
    if (distance > 1) turnTo(guard, Math.atan2(y - guard.y, x - guard.x), dt);
    if (distance <= left) {
      guard.x = x; guard.y = y;
      guard.path.shift();
    } else {
      guard.x += (x - guard.x) / distance * left;
      guard.y += (y - guard.y) / distance * left;
    }
    left -= distance;
  }
  guard.steps += dt;
  return !guard.path.length;
}

function updateGuard(guard, dt) {
  const seen = canSee(guard);
  guard.notice = Math.max(0, Math.min(NOTICE_TIME, guard.notice + (seen ? dt : -dt)));
  if (seen) guard.lastSeen = tileOf(player);

  if (seen && guard.notice >= NOTICE_TIME) guard.mode = 'chase';

  if (guard.mode === 'chase') {
    const here = tileOf(guard);
    if (seen && here.c === guard.lastSeen.c && here.r === guard.lastSeen.r) {
      // Sudah satu petak: langsung ke badannya.
      const angle = Math.atan2(player.y - guard.y, player.x - guard.x);
      turnTo(guard, angle, dt);
      guard.x += Math.cos(angle) * guard.run * dt;
      guard.y += Math.sin(angle) * guard.run * dt;
      guard.goal = null;
    } else if (walkTo(guard, guard.lastSeen, guard.run, dt) && !seen) {
      guard.mode = 'search';
      guard.timer = SEARCH_TIME;
    }
  } else if (seen) {
    // Curiga: berhenti dan menoleh dulu.
    turnTo(guard, Math.atan2(player.y - guard.y, player.x - guard.x), dt);
  } else if (guard.mode === 'patrol') {
    if (walkTo(guard, guard.route[guard.next], guard.walk, dt)) {
      guard.mode = 'wait';
      guard.timer = WAIT_TIME;
    }
  } else { // wait atau search: menengok ke sekeliling
    guard.timer -= dt;
    guard.angle += (guard.mode === 'search' ? 2.6 : 1.2) * dt;
    if (guard.timer <= 0) {
      if (guard.mode === 'wait') guard.next = (guard.next + 1) % guard.route.length;
      guard.mode = 'patrol';
      guard.goal = null;
    }
  }
}

// ---------- Satu langkah permainan ----------

function update(dt, dx, dy) {
  if (result) return;
  movePlayer(dx, dy, dt);

  // Lemari hanya berguna kalau tidak ada yang melihat kamu masuk.
  if (tileAt(player.x, player.y) !== 'L') player.hidden = false;
  else if (!player.hidden) player.hidden = !guards.some(canSee);

  for (const item of items) {
    if (!item.taken && canTake(item) && Math.hypot(item.x - player.x, item.y - player.y) < PICK_DISTANCE) item.taken = true;
  }
  if (tileAt(player.x, player.y) === 'G') { result = 'menang'; return; }

  for (const guard of guards) {
    updateGuard(guard, dt);
    if (!player.hidden && Math.hypot(guard.x - player.x, guard.y - player.y) < CATCH_DISTANCE) {
      result = 'ketahuan';
      caughtBy = guard;
      return;
    }
  }

  timeLeft = Math.max(0, timeLeft - dt);
  if (!timeLeft) result = 'telat';
}

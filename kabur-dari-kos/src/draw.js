'use strict';

// Semua gambar. Denahnya 800 x 520, dibesarkan sampai memenuhi jendela, sisanya halaman rumput.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const INK = '#14201f';

// ---------- Alat gambar ----------

function fill(c, color, build, line = INK, width = 2) {
  c.beginPath();
  build(c);
  c.fillStyle = color;
  c.fill();
  if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(); }
}
const box = (x, y, w, h, r = 3) => (c) => c.roundRect(x, y, w, h, r);
const oval = (x, y, rx, ry = rx) => (c) => c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
const poly = (...p) => (c) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };

// ---------- Denah (dilukis sekali per level) ----------

const COLORS = { floor: ['#1f4b4b', '#235252'], petal: ['#296060', '#2c6565'], wall: '#e6c98f', front: '#a9743f', base: '#7a4d28' };

let room = null;
let roomLevel = null;
let view = { scale: 1, x: 0, y: 0 }; // letak denah di kanvas, dalam pixel kanvas

function fitScreen() {
  const ratio = Math.min(devicePixelRatio, 2);
  const width = canvas.clientWidth * ratio, height = canvas.clientHeight * ratio;
  const bar = document.querySelector('.info').offsetHeight * ratio;
  const hidden = 26; // bagian dinding atas yang boleh ketutup baris info
  const scale = Math.min(width / 800, (height - bar) / (520 - hidden));
  const spare = height - bar - (520 - hidden) * scale;
  view = { scale, x: (width - 800 * scale) / 2, y: bar - hidden * scale + spare / 2 };
  canvas.width = width;
  canvas.height = height;
  roomLevel = null; // denahnya dilukis ulang
}
const useView = (c) => c.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
window.addEventListener('resize', fitScreen);
fitScreen();

function paintRoom() {
  room = document.createElement('canvas');
  room.width = canvas.width;
  room.height = canvas.height;
  const c = room.getContext('2d');
  useView(c);
  c.lineJoin = c.lineCap = 'round';
  paintYard(c);
  grid.forEach((row, r) => row.forEach((ch, k) => { if (ch !== '#') paintFloor(c, k * TILE, r * TILE, (k + r) % 2); }));
  grid.forEach((row, r) => row.forEach((ch, k) => {
    const x = k * TILE, y = r * TILE;
    if (ch === '#') paintWall(c, x, y, grid[r + 1] && grid[r + 1][k] !== '#');
    else if (ch === 'K' && row[k - 1] !== 'K') paintBed(c, x, y);
    else if (ch === 'M' && row[k - 1] !== 'M') paintTable(c, x, y);
    else if (ch === 'T') paintPlant(c, x, y);
    else if (ch === 'L') paintLocker(c, x, y);
  }));
}

// Halaman di luar kos: rumput dan semak, acak tapi selalu sama.
function paintYard(c) {
  const left = -view.x / view.scale, top = -view.y / view.scale;
  const right = left + room.width / view.scale, bottom = top + room.height / view.scale;
  c.fillStyle = '#17392c';
  c.fillRect(left, top, right - left, bottom - top);
  for (let r = Math.floor(top / TILE); r * TILE < bottom; r++) {
    for (let k = Math.floor(left / TILE); k * TILE < right; k++) {
      if (k >= 0 && k < 20 && r >= 0 && r < 13) continue;
      const random = (n) => Math.abs(Math.sin(k * 127.1 + r * 311.7 + n * 74.7) * 43758.5) % 1;
      const x = k * TILE, y = r * TILE;
      c.strokeStyle = '#25523d';
      c.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const gx = x + 4 + random(i) * 32, gy = y + 10 + random(i + 3) * 28;
        c.beginPath();
        c.moveTo(gx - 3, gy - 6); c.lineTo(gx, gy); c.lineTo(gx + 3, gy - 7);
        c.stroke();
      }
      const next = k === -1 || k === 20 || r === -1 || r === 13;
      if (next || random(7) > 0.3) continue;
      for (const [dx, dy, size] of [[11, 24, 10], [29, 25, 9], [20, 16, 12]]) fill(c, '#2c6b47', oval(x + dx, y + dy, size), '#0f2a20', 2);
      if (random(8) < 0.5) for (const [dx, dy] of [[14, 20], [25, 14], [28, 26]]) fill(c, '#ff8fb8', oval(x + dx, y + dy, 2.5), null);
    }
  }
}

// Tegel kunci: kelopak di tengah, seperempat lingkaran di tiap sudut.
function paintFloor(c, x, y, odd) {
  const { floor, petal } = level.colors ?? COLORS;
  c.fillStyle = floor[odd ? 0 : 1];
  c.fillRect(x, y, TILE, TILE);
  c.fillStyle = petal[odd ? 0 : 1];
  const m = TILE / 2;
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(x + m, y + m);
    c.rotate(i * Math.PI / 2);
    c.beginPath();
    c.ellipse(0, -7, 3.2, 6, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(-m, -m);
    c.arc(-m, -m, 8, 0, Math.PI / 2);
    c.fill();
    c.restore();
  }
}

function paintWall(c, x, y, hasFront) {
  const { wall, front, base } = level.colors ?? COLORS;
  c.fillStyle = wall;
  c.fillRect(x, y, TILE, TILE);
  if (!hasFront) return;
  c.fillStyle = front;
  c.fillRect(x, y + TILE - 13, TILE, 13);
  c.fillStyle = base;
  c.fillRect(x, y + TILE - 4, TILE, 4);
  c.fillStyle = 'rgba(0, 0, 0, 0.28)';
  c.fillRect(x, y + TILE, TILE, 6);
}

function paintBed(c, x, y) {
  fill(c, '#8a5a35', box(x + 2, y + 3, TILE * 2 - 4, TILE - 6, 4));
  fill(c, '#f4ead6', box(x + 6, y + 6, TILE * 2 - 12, TILE - 12, 3), null);
  fill(c, '#ffffff', box(x + 8, y + 10, 15, TILE - 20, 5), '#b9ab90', 1.5);
  fill(c, '#3f7fb5', box(x + 30, y + 6, TILE * 2 - 36, TILE - 12, 3), null);
  c.fillStyle = '#6fa8d6';
  for (let i = 0; i < 4; i++) c.fillRect(x + 36 + i * 10, y + 6, 4, TILE - 12);
}

function paintTable(c, x, y) {
  fill(c, '#6d4426', box(x + 3, y + 8, TILE * 2 - 6, TILE - 11, 4));
  fill(c, '#a86c3c', box(x + 3, y + 4, TILE * 2 - 6, TILE - 14, 4));
  fill(c, '#f3ead2', oval(x + 22, y + 15, 6), '#14201f', 1.5);
  fill(c, '#5b3216', oval(x + 22, y + 15, 3.5), null);
  fill(c, '#d9534a', box(x + 46, y + 9, 17, 12, 1), '#14201f', 1.5);
}

function paintPlant(c, x, y) {
  const m = x + TILE / 2;
  for (const [dx, dy] of [[-10, -2], [10, -2], [-6, -10], [6, -10], [0, -13]]) fill(c, '#4c9a4f', oval(m + dx, y + 20 + dy, 6, 8), '#1d4a2a', 1.5);
  fill(c, '#c8643b', poly(m - 10, y + 22, m + 10, y + 22, m + 7, y + 36, m - 7, y + 36));
}

function paintLocker(c, x, y) {
  fill(c, '#5f3b22', box(x + 3, y + 1, TILE - 6, TILE - 3, 3));
  fill(c, '#8c5a33', box(x + 6, y + 4, 13, TILE - 10, 2), '#3c2413', 1.5);
  fill(c, '#8c5a33', box(x + 21, y + 4, 13, TILE - 10, 2), '#3c2413', 1.5);
  c.fillStyle = '#ffd23f';
  c.fillRect(x + 15, y + 19, 2.5, 5);
  c.fillRect(x + 22.5, y + 19, 2.5, 5);
}

// ---------- Barang ----------

const ITEM_ART = {
  'laptop': (c) => {
    fill(c, '#cfd8e3', box(-9, -9, 18, 12, 2));
    fill(c, '#4aa3df', box(-7, -7, 14, 8, 1), null);
    fill(c, '#9aa7b8', poly(-9, 4, 9, 4, 12, 9, -12, 9));
  },
  'gitar': (c) => {
    c.rotate(0.7);
    fill(c, '#6b3f1f', box(-2, -14, 4, 16, 1));
    fill(c, '#e08a35', oval(0, 3, 5.5));
    fill(c, '#e08a35', oval(0, 9, 7.5, 6));
    fill(c, '#4a2812', oval(0, 6, 2.5), null);
  },
  'sandal': (c) => {
    for (const x of [-5.5, 5.5]) {
      fill(c, '#f5f5f5', oval(x, 0, 4.5, 10));
      c.strokeStyle = '#2d7dd2';
      c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x - 3.5, 1); c.lineTo(x, -4); c.lineTo(x + 3.5, 1); c.stroke();
    }
  },
  'bantal': (c) => {
    fill(c, '#ffffff', (p) => { p.moveTo(-12, -8); p.quadraticCurveTo(0, -5, 12, -8); p.quadraticCurveTo(9, 0, 12, 8); p.quadraticCurveTo(0, 5, -12, 8); p.quadraticCurveTo(-9, 0, -12, -8); });
    c.fillStyle = '#e0578a';
    for (const [x, y] of [[-5, -1], [1, 2], [6, -2]]) c.fillRect(x - 1.5, y - 1.5, 3, 3);
  },
  'magic com': (c) => {
    fill(c, '#f6f1ee', box(-10, -5, 20, 14, 5));
    fill(c, '#e0578a', (p) => { p.moveTo(-10, -4); p.quadraticCurveTo(0, -16, 10, -4); p.closePath(); });
    fill(c, '#ffd23f', oval(0, 3, 2.5), null);
  },
  'kipas': (c) => {
    fill(c, '#3c8d7c', box(-7, 7, 14, 4, 2));
    fill(c, '#3c8d7c', box(-1.5, 0, 3, 8, 1), null);
    fill(c, '#e8f4f1', oval(0, -3, 10));
    for (let i = 0; i < 3; i++) { c.save(); c.translate(0, -3); c.rotate(i * 2.1); fill(c, '#58b8a4', oval(0, -4.5, 2.6, 4), null); c.restore(); }
  },
  'galon': (c) => {
    fill(c, '#7cc4ee', box(-8, -6, 16, 17, 4));
    fill(c, '#7cc4ee', box(-3, -12, 6, 7, 1));
    c.fillStyle = '#d8f0fd';
    c.fillRect(-5, -2, 3, 9);
  },
};

function drawItem(item, time) {
  ctx.save();
  if (!canTake(item)) ctx.globalAlpha = 0.4; // belum gilirannya
  ctx.translate(item.x, item.y + Math.sin(time * 3 + item.x) * 1.5);
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 244, 205, 0.24)';
  ctx.fill();
  ITEM_ART[item.name](ctx);
  ctx.restore();
}

// ---------- Orang ----------

// Kaki dan bayangan, lalu badan naik turun sedikit waktu jalan.
function drawWalker(who, moving, paint) {
  const swing = moving ? Math.sin(who.steps * 14) : 0;
  ctx.save();
  ctx.translate(who.x, who.y);
  fill(ctx, 'rgba(0, 0, 0, 0.35)', oval(0, 12, 12, 5), null);
  fill(ctx, '#3b2a22', oval(-4.5, 11 + swing * 2.5, 3.5, 3), null);
  fill(ctx, '#3b2a22', oval(4.5, 11 - swing * 2.5, 3.5, 3), null);
  ctx.translate(0, -Math.abs(swing) * 1.5);
  paint(ctx);
  ctx.restore();
}

function face(c, look, skin, y) {
  fill(c, skin, oval(0, y, 8.5, 8));
  c.fillStyle = INK;
  for (const x of [-3, 3]) { c.beginPath(); c.ellipse(x + look * 2, y + 1.5, 1.4, 1.8, 0, 0, Math.PI * 2); c.fill(); }
}

function drawPlayer() {
  if (player.hidden) {
    // Cuma kelihatan mata di celah lemari.
    const { c, r } = tileOf(player);
    const x = (c + 0.5) * TILE, y = (r + 0.5) * TILE - 6;
    fill(ctx, '#000000', box(x - 9, y - 5, 18, 10, 4), null);
    for (const dx of [-4, 4]) { fill(ctx, '#ffffff', oval(x + dx, y, 3), null); fill(ctx, INK, oval(x + dx + player.face, y, 1.4), null); }
    return;
  }
  drawWalker(player, player.moving, (c) => {
    fill(c, '#3566a8', box(-player.face * 7 - 5, -5, 10, 14, 4)); // tas
    fill(c, '#ff7a3d', box(-7.5, -4, 15, 15, 6));
    face(c, player.face, '#f0b98a', -10);
    fill(c, '#2b1b17', (p) => { p.moveTo(-9, -9); p.quadraticCurveTo(-10, -20, 0, -20); p.quadraticCurveTo(10, -20, 9, -9); p.quadraticCurveTo(4, -14, 0, -13); p.quadraticCurveTo(-5, -14, -9, -9); }, INK, 1.5);
  });
}

function drawGuard(guard) {
  const look = Math.cos(guard.angle);
  const walking = guard.mode === 'patrol' || guard.mode === 'chase';
  const flashlight = (c) => {
    c.save();
    c.translate(0, 2);
    c.rotate(guard.angle);
    fill(c, '#e8e8e8', box(8, -2.5, 9, 5, 1.5), INK, 1.5);
    c.restore();
  };
  drawWalker(guard, walking, (c) => {
    if (guard.look === 'ibu') {
      fill(c, '#c2255c', poly(-6, -4, 6, -4, 12, 11, -12, 11));
      c.fillStyle = '#ffd3e2';
      for (const [x, y] of [[-3, 0], [3, 2], [-6, 6], [0, 7], [7, 7]]) { c.beginPath(); c.arc(x, y, 1.4, 0, Math.PI * 2); c.fill(); }
      fill(c, '#3a2430', oval(0, -12, 9.5, 9));
      face(c, look, '#e3a273', -9);
      for (const [x, y] of [[-8, -17], [0, -20], [8, -17]]) fill(c, '#ff8fb8', oval(x, y, 4, 3.5), INK, 1.5);
    } else {
      fill(c, '#2f6f4f', box(-9, 0, 18, 12, 3)); // sarung kotak-kotak
      c.fillStyle = '#d8c25a';
      for (const x of [-5, 1, 6]) c.fillRect(x - 1, 1, 1.5, 10);
      c.fillRect(-8, 5, 16, 1.5);
      fill(c, '#f5f5f0', box(-7.5, -5, 15, 8, 3));
      face(c, look, '#c98b5f', -10);
      fill(c, '#1f1f26', box(-8, -20, 16, 7, 2)); // peci
      fill(c, '#3a2a22', box(-4 + look * 2, -6.5, 8, 2, 1), null); // kumis
    }
    flashlight(c);
  });
  const sign = guard.mode === 'chase' ? '!' : guard.notice > 0 || guard.mode === 'search' ? '?' : '';
  if (sign) {
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.strokeText(sign, guard.x, guard.y - 28);
    ctx.fillStyle = sign === '!' ? '#ff6b4a' : '#ffd23f';
    ctx.fillText(sign, guard.x, guard.y - 28);
  }
}

// Bentuk cahaya sama persis dengan jarak pandang di game.js.
function drawBeam(guard) {
  ctx.beginPath();
  ctx.moveTo(guard.x, guard.y);
  for (let i = -20; i <= 20; i++) {
    const angle = guard.angle + i / 20 * VIEW_ANGLE;
    const d = rayLength(guard.x, guard.y, angle, VIEW_DISTANCE);
    ctx.lineTo(guard.x + Math.cos(angle) * d, guard.y + Math.sin(angle) * d);
  }
  ctx.closePath();
  const color = guard.mode === 'chase' ? '255, 120, 80' : '255, 222, 120';
  const glow = ctx.createRadialGradient(guard.x, guard.y, 5, guard.x, guard.y, VIEW_DISTANCE);
  glow.addColorStop(0, `rgba(${color}, 0.75)`);
  glow.addColorStop(1, `rgba(${color}, 0.3)`);
  ctx.fillStyle = glow;
  ctx.fill();
}

// ---------- Gerbang ----------

function drawGate(time) {
  const open = allTaken();
  grid.forEach((row, r) => row.forEach((ch, k) => {
    if (ch !== 'G') return;
    const x = k * TILE, y = r * TILE;
    if (open) {
      ctx.fillStyle = `rgba(255, 210, 63, ${0.55 + Math.sin(time * 6) * 0.25})`;
      ctx.fillRect(x, y, TILE, TILE);
      return;
    }
    ctx.fillStyle = '#93a8a6';
    for (let i = 0; i < 5; i++) ctx.fillRect(x + 3 + i * 8, y + 4, 3.5, TILE - 8);
    ctx.fillRect(x, y + 9, TILE, 4);
    ctx.fillRect(x, y + TILE - 13, TILE, 4);
  }));
}

// ---------- Satu gambar penuh ----------

function draw(time) {
  if (roomLevel !== level) { paintRoom(); roomLevel = level; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(room, 0, 0);
  useView(ctx);
  ctx.lineJoin = ctx.lineCap = 'round';
  drawGate(time);
  guards.forEach(drawBeam);
  for (const item of items) if (!item.taken) drawItem(item, time);
  [player, ...guards].sort((a, b) => a.y - b.y).forEach((who) => (who === player ? drawPlayer() : drawGuard(who)));
}

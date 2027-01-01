// Satuan: pixel dan detik
const MOVE_SPEED = 220;
const JUMP_SPEED = 620;
const GRAVITY = 1800;
const MAX_FALL_SPEED = 900;

const SMALL_HEIGHT = 32;
const BIG_HEIGHT = 48;
const MUSTARD_TIME = 8;
const SAFE_TIME = 1.5; // kebal sebentar setelah mengecil
const DEATH_PAUSE = 0.7;
const START_LIVES = 3;
const MAX_LIVES = 5;
const LAND_TIME = 0.15; // lama badan gepeng saat mendarat

const player = { x: 0, y: 0, w: 24, h: SMALL_HEIGHT, vx: 0, vy: 0, onGround: false, mustardTime: 0, safeTime: 0, deadTime: 0, fire: false, facing: 1, landTime: 0 };
let lives = START_LIVES;

function respawn() {
  Object.assign(player, {
    x: spawnPoint.x, y: spawnPoint.y, h: SMALL_HEIGHT, vx: 0, vy: 0, onGround: false, mustardTime: 0, safeTime: 0, deadTime: 0, fire: false,
  });
  cameraX = centeredCamera();
}

// Permainan berhenti selama deadTime, setelah itu main.js yang memunculkan lagi
function die() {
  lives--;
  player.deadTime = DEATH_PAUSE;
  addBurst(player, "#d9603b", 20);
  shakeTime = 0.3;
  playSound("die");
}

// Kena musuh, bos, atau api. Jatuh ke air langsung memanggil die().
function hurt() {
  if (player.deadTime > 0) return; // kena dua bahaya sekaligus tetap satu nyawa
  if (player.mustardTime > 0 || player.safeTime > 0) return;
  if (player.h === BIG_HEIGHT) {
    setHeight(SMALL_HEIGHT);
    player.fire = false;
    player.safeTime = SAFE_TIME;
    playSound("hurt");
  } else {
    die();
  }
}

// Kaki tetap di tempat, yang berubah kepalanya
function setHeight(height) {
  player.y += player.h - height;
  player.h = height;
  // Membesar tepat di bawah blok: turunkan sampai kepalanya pas di bawah blok itu
  if (hitsSolid(player)) player.y = Math.ceil(player.y / TILE) * TILE;
}

function hitsSolid(box) {
  const left = Math.floor(box.x / TILE);
  const right = Math.ceil((box.x + box.w) / TILE) - 1;
  const top = Math.floor(box.y / TILE);
  const bottom = Math.ceil((box.y + box.h) / TILE) - 1;
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      if (isSolid(col, row)) return true;
    }
  }
  return false;
}

// Gerak per sumbu, lalu tempelkan ke tepi tile kalau nabrak. Dipakai player, roti yang jalan, dan bola api.
function moveBox(box, dt) {
  const hit = { wall: false, floor: false, ceiling: false };
  box.vy = Math.min(box.vy + GRAVITY * dt, MAX_FALL_SPEED);

  box.x += box.vx * dt;
  if (hitsSolid(box)) {
    hit.wall = true;
    box.x = box.vx > 0
      ? Math.floor((box.x + box.w) / TILE) * TILE - box.w
      : Math.ceil(box.x / TILE) * TILE;
  }

  box.y += box.vy * dt;
  if (hitsSolid(box)) {
    if (box.vy > 0) {
      hit.floor = true;
      box.y = Math.floor((box.y + box.h) / TILE) * TILE - box.h;
    } else {
      hit.ceiling = true;
      box.y = Math.ceil(box.y / TILE) * TILE;
    }
    box.vy = 0;
  }
  return hit;
}

function updatePlayer(dt) {
  player.mustardTime = Math.max(0, player.mustardTime - dt);
  player.safeTime = Math.max(0, player.safeTime - dt);

  player.vx = (input.right - input.left) * MOVE_SPEED;
  if (player.vx !== 0) player.facing = Math.sign(player.vx);
  // Mentok di tepi kiri layar: yang sudah lewat tidak bisa didatangi lagi
  player.vx = Math.max(player.vx + windPush(), (cameraX - player.x) / dt);
  if (input.jump && player.onGround) {
    player.vy = -JUMP_SPEED;
    addDust(player, 4);
    playSound("jump");
  }

  const wasInAir = !player.onGround;
  const hit = moveBox(player, dt);
  player.onGround = hit.floor;

  player.landTime = Math.max(0, player.landTime - dt);
  if (hit.floor && wasInAir) {
    player.landTime = LAND_TIME;
    addDust(player, 6);
  }
  if (hit.floor && player.vx !== 0 && Math.random() < 8 * dt) addDust(player, 1);
  if (player.mustardTime > 0 && Math.random() < 25 * dt) {
    addPuff(player.x + Math.random() * player.w, player.y + Math.random() * player.h, "#fff3a0", 0, -30);
  }
  if (hit.ceiling) bumpBlock();

  if (player.y > level.length * TILE) {
    addSplash(player);
    die();
  }
}

function drawPlayer(ctx) {
  if (player.deadTime > 0 || lives === 0) return;
  if (Math.floor(player.safeTime * 10) % 2 === 1) return; // berkedip saat kebal sebentar

  drawShadow(ctx, player);
  let hero = player.fire ? SPRITES.fireHero : SPRITES.hero;
  if (player.mustardTime > 0) {
    // Kemilau emas cepat, melambat kalau mustardnya mau habis
    const colorsPerSecond = player.mustardTime > 2 ? 15 : 4;
    hero = SPRITES.mustardHeroes[Math.floor(player.mustardTime * colorsPerSecond) % SPRITES.mustardHeroes.length];
  }

  let pose = animationTime() % 3 < 0.15 ? "blink" : "stand";
  if (!player.onGround) pose = "jump";
  else if (player.vx !== 0) pose = WALK_CYCLE[Math.floor(player.x / 14) % WALK_CYCLE.length];

  const size = player.h === BIG_HEIGHT ? hero.big : hero.small;
  // Gepeng saat mendarat, memanjang saat melesat naik
  let stretch = 0;
  if (player.landTime > 0) stretch = -0.22 * (player.landTime / LAND_TIME);
  else if (!player.onGround && player.vy < 0) stretch = 0.14 * (-player.vy / JUMP_SPEED);
  drawHero(ctx, size[pose], player, progress, player.facing < 0, 1 - stretch, 1 + stretch);
}

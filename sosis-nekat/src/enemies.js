const STOMP_BOUNCE = 400;
const STOMP_DEPTH = 16; // kaki boleh masuk sedalam ini dari atas musuh dan tetap dihitung injakan

// Musuh khusus Mode Nekat
const PEPPER_JUMP = 560;
const PEPPER_SPEED = 100; // maju saat di udara, lompatan berikutnya balik lagi
const PEPPER_REST = 0.5;
const TOMATO_SWING = 28; // naik turun sejauh ini dari tempatnya
const EGG_SIGHT = 170; // jarak pemain yang bikin telurnya jatuh
const EGG_SHAKE = 0.4; // aba-aba sebelum talinya putus
const SPECIAL_ENEMIES = {
  J: { kind: "pepper", w: 28, h: 28 },
  T: { kind: "tomato", w: 28, h: 24 },
  e: { kind: "egg", w: 22, h: 26 },
};

let enemies;
let enemySpeed;

function loadEnemies(speed) {
  enemySpeed = speed;
  enemies = [];
  addEnemies(0);
}

function addEnemies(fromCol) {
  enemies.push(
    ...findTiles("E", fromCol).map((tile) => createEnemy(tile, false)),
    ...findTiles("D", fromCol).map((tile) => createEnemy(tile, true)),
  );
  Object.entries(SPECIAL_ENEMIES).forEach(([symbol, { kind, w, h }]) => {
    enemies.push(...findTiles(symbol, fromCol).map((tile) => {
      const y = tile.y + TILE - h;
      return { kind, x: tile.x + (TILE - w) / 2, y, w, h, homeY: y, dir: 1, vy: 0, time: 0, alive: true, burning: false };
    }));
  });
}

const MOVE_SPECIAL = {
  // Diam sebentar, lompat ke kanan, diam, lompat balik ke kiri
  pepper(enemy, dt) {
    enemy.time += dt;
    if (enemy.y === enemy.homeY && enemy.time < PEPPER_REST) return;
    if (enemy.y === enemy.homeY) enemy.vy = -PEPPER_JUMP;
    enemy.vy += GRAVITY * dt;
    enemy.x += enemy.dir * PEPPER_SPEED * dt;
    enemy.y += enemy.vy * dt;
    if (enemy.y < enemy.homeY) return;
    enemy.y = enemy.homeY;
    enemy.dir *= -1;
    enemy.time = 0;
  },
  tomato(enemy, dt) {
    enemy.time += dt;
    enemy.y = enemy.homeY + Math.sin(enemy.time * 2.5 + enemy.x) * TOMATO_SWING;
  },
  // Menggantung sampai pemain dekat, goyang, lalu jatuh dan pecah. time > 0 = sudah lihat pemain.
  egg(enemy, dt) {
    if (enemy.time === 0 && Math.abs(player.x - enemy.x) > EGG_SIGHT) return;
    enemy.time += dt;
    if (enemy.time < EGG_SHAKE) return;
    enemy.vy += GRAVITY * dt;
    enemy.y += enemy.vy * dt;
    const bottom = enemy.y + enemy.h;
    if (!isSolid(Math.floor((enemy.x + enemy.w / 2) / TILE), Math.floor(bottom / TILE)) && bottom < WATER_Y + 20) return;
    enemy.alive = false;
    addBurst(enemy, "#ffd23f", 8);
    addBurst(enemy, "#ffffff", 8);
    playSound("crack");
  },
};

// Api jalan (burning) tidak bisa diinjak, harus ditembak, ditabrak saat kebal, atau dihindari
function createEnemy(tile, burning) {
  return { x: tile.x + 2, y: tile.y + 8, w: 28, h: 24, dir: 1, alive: true, burning };
}

function updateEnemies(dt) {
  enemies.forEach((enemy) => {
    if (!enemy.alive) return;
    if (enemy.kind) {
      MOVE_SPECIAL[enemy.kind](enemy, dt);
      return;
    }
    const nextX = enemy.x + enemy.dir * enemySpeed * dt;
    const row = Math.floor(enemy.y / TILE);
    const frontCol = enemy.dir > 0
      ? Math.ceil((nextX + enemy.w) / TILE) - 1
      : Math.floor(nextX / TILE);

    // Putar arah kalau di depan ada dinding atau pijakannya habis
    if (isSolid(frontCol, row) || !isSolid(frontCol, row + 1)) enemy.dir *= -1;
    else enemy.x = nextX;
  });
}

function hitEnemies() {
  const enemy = enemies.find((e) => e.alive && touchesPlayer(e));
  if (!enemy) return;
  const feetDepth = player.y + player.h - enemy.y;
  if (!enemy.burning && player.vy > 0 && feetDepth <= STOMP_DEPTH) {
    enemy.alive = false;
    player.vy = -STOMP_BOUNCE;
    addSquashed(enemy);
    if (stage === ENDLESS) comboStomp(enemy);
    else playSound("stomp");
  } else if (player.mustardTime > 0) {
    enemy.alive = false;
    addBurst(enemy, "#ff8c1a");
    playSound("stomp");
  } else {
    hurt();
  }
}

function drawEnemies(ctx) {
  enemies.forEach((enemy) => {
    if (!enemy.alive) return;
    drawShadow(ctx, enemy);
    if (enemy.kind) {
      drawSpecialEnemy(ctx, enemy);
      return;
    }
    if (enemy.burning) drawWalkingFire(ctx, enemy);
    else drawSprite(ctx, SPRITES.enemy[Math.floor(enemy.x / 8) % 2], enemy);
  });
}

function drawWalkingFire(ctx, box) {
  drawGlow(ctx, box.x + box.w / 2, box.y + 4, 36, "255, 130, 30");
  drawSprite(ctx, SPRITES.walkingFire[Math.floor(animationTime() * 9) % 4], box);
}

function drawSpecialEnemy(ctx, enemy) {
  const frames = SPRITES[enemy.kind];
  if (enemy.kind === "tomato") {
    drawSprite(ctx, frames[Math.floor(animationTime() * 8) % 2], enemy);
  } else if (enemy.kind === "pepper") {
    // Gepeng saat ancang-ancang, memanjang saat melesat naik
    const crouching = enemy.y === enemy.homeY && enemy.time > PEPPER_REST - 0.2;
    const stretch = crouching ? -0.2 : enemy.vy < 0 && enemy.y < enemy.homeY ? 0.15 : 0;
    drawSprite(ctx, frames[0], enemy, player.x < enemy.x, 1 - stretch, 1 + stretch);
  } else {
    const hanging = enemy.time < EGG_SHAKE;
    const wobble = hanging && enemy.time > 0 ? Math.sin(animationTime() * 50) * 3 : 0;
    if (hanging) {
      ctx.fillStyle = isNight() ? "#c3cbdc" : "#5c6370";
      ctx.fillRect(enemy.x + enemy.w / 2 - 1, 0, 2, enemy.y + 2); // tali
    }
    drawSprite(ctx, frames[0], { ...enemy, x: enemy.x + wobble });
  }
}

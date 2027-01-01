const BUN_SPEED = 80;

let coins;
let finish;
let checkpoints;
let fires;
let powerUps;
let hearts;

function loadItems() {
  coins = [];
  checkpoints = [];
  fires = [];
  hearts = [];
  powerUps = [];
  finish = findTiles("F")[0];
  addItems(0);
}

function addItems(fromCol) {
  coins.push(...findTiles("o", fromCol).map((tile) => ({ x: tile.x + 8, y: tile.y + 8, w: 16, h: 16, collected: false })));
  checkpoints.push(...findTiles("C", fromCol).map((tile) => ({ ...tile, active: false })));
  // Area kena api sedikit lebih kecil dari gambarnya
  fires.push(...findTiles("^", fromCol).map((tile) => ({ x: tile.x + 6, y: tile.y + 16, w: 20, h: 16 })));
  hearts.push(...findTiles("H", fromCol).map((tile) => ({ ...tile, taken: false })));
  powerUps.push(
    ...findTiles("M", fromCol).map((tile) => ({ ...tile, type: "bun", taken: false })),
    ...findTiles("S", fromCol).map((tile) => ({ ...tile, type: "mustard", taken: false })),
    ...findTiles("A", fromCol).map((tile) => ({ ...tile, type: "sauce", taken: false })),
  );
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function touchesPlayer(box) {
  return overlaps(player, box);
}

function collectCoins() {
  coins.forEach((coin) => {
    if (!coin.collected && !coin.inBlock && touchesPlayer(coin)) collectCoin(coin);
  });
}

function collectCoin(coin) {
  coin.collected = true;
  addBurst(coin, "#ffd23f", 6);
  playSound("coin");
  if (stage === ENDLESS) countRunCoin(coin);
  else earnCoin();
}

// Hati tidak muncul lagi setelah mati, supaya nyawa tidak bisa ditambah terus
function takeHearts() {
  hearts.forEach((heart) => {
    if (heart.taken || !touchesPlayer(heart)) return;
    heart.taken = true;
    gainLife(heart);
  });
}

function gainLife(box) {
  const full = lives === MAX_LIVES;
  if (!full) lives++;
  addBurst(box, "#e8304a", 12);
  addRing(box);
  addText(box, full ? "MAX" : "+1", SPRITES.heart);
  playSound("life");
}

function collectedCount() {
  return coins.filter((coin) => coin.collected).length;
}

function takePowerUps() {
  powerUps.forEach((powerUp) => {
    if (powerUp.taken || !touchesPlayer(powerUp)) return;
    powerUp.taken = true;
    if (powerUp.type === "bun") {
      setHeight(BIG_HEIGHT);
      playSound("powerUp");
    } else if (powerUp.type === "sauce") {
      setHeight(BIG_HEIGHT);
      player.fire = true;
      addText(powerUp, "F: tembak!");
      playSound("powerUp");
    } else {
      player.mustardTime = MUSTARD_TIME;
      playSound("mustard");
    }
    addBurst(powerUp, "#fff");
    addRing(powerUp);
  });
}

// Roti dari blok: muncul di atas blok lalu jalan ke kanan
function addMovingBun(block) {
  powerUps.push({
    type: "bun", taken: false, moving: true,
    x: block.x, y: block.y - TILE, w: TILE, h: TILE, vx: BUN_SPEED, vy: 0,
  });
}

function updatePowerUps(dt) {
  powerUps.forEach((powerUp) => {
    if (!powerUp.moving) return;
    const direction = Math.sign(powerUp.vx);
    if (moveBox(powerUp, dt).wall) powerUp.vx = -direction * BUN_SPEED;
  });
}

function resetPowerUps() {
  powerUps = powerUps.filter((powerUp) => !powerUp.moving);
  refillBunBlocks();
  powerUps.forEach((powerUp) => { powerUp.taken = false; });
}

function activateCheckpoints() {
  checkpoints.forEach((checkpoint) => {
    if (checkpoint.active || !touchesPlayer(checkpoint)) return;
    checkpoint.active = true;
    addText(checkpoint, "Checkpoint!");
    addBurst(checkpoint, "#2e9e4f", 14);
    playSound("checkpoint");
    spawnPoint = { x: checkpoint.x, y: checkpoint.y };
    if (stage === ENDLESS) changeTheme(checkpoint);
  });
}

function drawFlag(ctx, tile, [light, mid, dark]) {
  const x = tile.x + 8;
  shape(ctx, (p) => p.roundRect(x - 2, tile.y - 2, 4, tile.h + 2, 2), blend(ctx, x - 2, 0, x + 2, 0, "#ffffff", "#c3cbdc", "#7f8aa3"), "rgba(20, 22, 31, 0.5)", 0.8);
  oval(ctx, x, tile.y - 3, 3, 3, ballColor(ctx, x, tile.y - 3, 3, "#fff6b8", "#ffcc2a", "#b87800"));
  // Kain melambai, makin jauh dari tiang makin lebar gerakannya
  const wave = (across) => Math.sin(animationTime() * 6 - across * 0.35) * (across / 8);
  shape(ctx, (p) => {
    for (let i = 0; i <= 20; i += 2) p.lineTo(x + 2 + i, tile.y + wave(i));
    for (let i = 20; i >= 0; i -= 2) p.lineTo(x + 2 + i, tile.y + 14 + wave(i));
    p.closePath();
  }, blend(ctx, x, 0, x + 22, 0, mid, light, mid, dark), "rgba(20, 22, 31, 0.5)", 0.8);
}

// Naik turun pelan. Roti yang jalan tidak ikut mengambang.
function floating(box) {
  return { ...box, y: box.y - 3 + Math.sin(animationTime() * 3 + box.x) * 3 };
}

// Lidah api lancip, lean = ujungnya condong ke mana
function drawFlame(ctx, x, bottom, width, height, lean, color) {
  shape(ctx, (p) => {
    p.moveTo(x - width * 0.45, bottom);
    p.bezierCurveTo(x - width * 0.7, bottom - height * 0.45, x - width * 0.1 + lean * 0.3, bottom - height * 0.55, x + lean, bottom - height);
    p.bezierCurveTo(x + width * 0.25 + lean * 0.3, bottom - height * 0.6, x + width * 0.7, bottom - height * 0.4, x + width * 0.45, bottom);
  }, color, null);
}

// Kobaran api selebar satu tile di atas bara
function drawFire(ctx, center, ground) {
  const time = animationTime();
  drawGlow(ctx, center, ground - 8, 34, "255, 130, 30");
  const tongues = [-10, 10, 0].map((side, i) => ({
    x: center + side,
    height: (i === 2 ? 25 : 18) + Math.sin(time * 11 + center + i * 2.1) * 3.5,
    lean: Math.sin(time * 7 + center * 0.7 + i * 1.7) * 3,
  }));
  // Semua lidah per lapis warna, supaya apinya menyatu
  [["#e8320f", 1], ["#ff9420", 0.72], ["#ffe98a", 0.42]].forEach(([color, size]) => {
    tongues.forEach(({ x, height, lean }) => drawFlame(ctx, x, ground, 20 * size, height * size, lean * size, color));
  });
  [[-11, 4.6], [-3.5, 3.8], [4, 4.6], [11.5, 4]].forEach(([side, size], i) => {
    oval(ctx, center + side, ground, size, size * 0.75, ballColor(ctx, center + side, ground, size, "#ff9a3c", "#7a3020", "#2a2028"), "#1c141a", 0.7, i);
  });
}

function drawItems(ctx) {
  coins.forEach((coin) => {
    if (!coin.collected && !coin.inBlock) drawSpinningCoin(ctx, coin);
  });

  hearts.forEach((heart) => {
    if (heart.taken) return;
    const beat = 1 + Math.max(0, Math.sin(animationTime() * 6)) * 0.18;
    drawSprite(ctx, SPRITES.heart, floating(heart), false, beat, beat);
  });

  powerUps.forEach((powerUp) => {
    if (powerUp.taken) return;
    drawSprite(ctx, SPRITES[powerUp.type], powerUp.moving ? powerUp : floating(powerUp));
  });

  // Cuma yang kelihatan, karena api paling berat digambar
  fires.filter((fire) => fire.x > cameraX - 60 && fire.x < cameraX + screenWidth + 40)
    .forEach((fire) => drawFire(ctx, fire.x + fire.w / 2, fire.y + fire.h));

  // Checkpoint: abu-abu, jadi hijau setelah disentuh
  checkpoints.forEach((checkpoint) => drawFlag(ctx, checkpoint, checkpoint.active ? ["#8ff0a4", "#2e9e4f", "#14602c"] : ["#d5dae3", "#9aa0ac", "#5f6573"]));
  if (finish && !bossAlive()) drawFlag(ctx, finish, ["#ff8a8a", "#d7263d", "#8a0f22"]); // muncul setelah bosnya kalah
}

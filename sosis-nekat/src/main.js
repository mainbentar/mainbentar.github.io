const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
// Ukuran layar untuk aturan main: kamera, arena bos, dan menu. Selalu sama di semua perangkat supaya kesulitannya sama.
const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 480;
// Yang digambar mengikuti bentuk jendela: dunia di kanan kelihatan lebih banyak, atau langit di atas lebih tinggi
let screenWidth = VIEW_WIDTH;
let skyHeight = 0;

function fitScreen() {
  const shape = Math.max(1.25, Math.min(innerWidth / innerHeight, 2.6));
  const width = Math.min(innerWidth, innerHeight * shape);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${width / shape}px`;
  screenWidth = Math.max(VIEW_WIDTH, VIEW_HEIGHT * shape);
  skyHeight = screenWidth / shape - VIEW_HEIGHT;
  canvas.width = Math.round(screenWidth * 2); // dua kali lipat supaya gambarnya tajam
  canvas.height = Math.round((VIEW_HEIGHT + skyHeight) * 2);
  ctx.setTransform(2, 0, 0, 2, 0, skyHeight * 2);
  ctx.imageSmoothingQuality = "high";
}
window.addEventListener("resize", fitScreen);
fitScreen();

// Tulisan dan menu dirancang untuk lebar 800, jadi digeser ke tengah layar
function drawCentered(paint) {
  ctx.save();
  ctx.translate((screenWidth - VIEW_WIDTH) / 2, 0);
  paint();
  ctx.restore();
}

const STEP = 1 / 60; // fisika jalan 60x per detik, tidak tergantung refresh rate monitor
let lastTime = performance.now();
let accumulator = 0;
let won = false;
let paused = false;
let stage = 0;
let cameraX = 0; // tepi kiri layar. Cuma maju, kecuali saat muncul lagi setelah mati.

function loadStage(index) {
  screen = "play";
  stage = index;
  won = false;
  paused = false;
  effects = [];
  fireballs = [];
  if (stage === ENDLESS) startEndless();
  else loadLevel(STAGES[stage].map);
  loadItems();
  loadBlocks();
  loadEnemies(STAGES[stage]?.enemySpeed);
  loadBoss();
  respawn();
  if (stage === ENDLESS) updateEndless();
}

function startOver(index) {
  saveDistance();
  lives = START_LIVES;
  loadStage(index);
}

function isGameOver() {
  return lives === 0 && player.deadTime <= 0;
}

// Lanjut dari layar menang atau game over
function goNext() {
  if (!won) startOver(stage);
  else if (stage < STAGES.length - 1) loadStage(stage + 1); // nyawa dibawa ke stage berikutnya
  else openMenu(stage);
}

canvas.addEventListener("click", (event) => {
  if (screen === "menu") {
    const box = canvas.getBoundingClientRect();
    const scale = screenWidth / box.width;
    tapMenu((event.clientX - box.left) * scale - (screenWidth - VIEW_WIDTH) / 2, (event.clientY - box.top) * scale - skyHeight);
  } else if (paused) {
    paused = false;
  } else if (won || isGameOver()) {
    goNext();
  }
});

function update(dt) {
  if (screen === "menu" || paused) return;
  updateEffects(dt);
  if (won) {
    if (input.next) goNext();
    else if (input.restart) startOver(stage);
    return;
  }
  if (player.deadTime > 0) {
    player.deadTime -= dt;
    if (player.deadTime > 0) return;
    if (lives > 0) {
      respawn();
      resetPowerUps();
      if (stage === ENDLESS) stopHappening();
      if (bossAlive()) loadBoss();
    } else {
      saveDistance();
    }
    return;
  }
  if (lives === 0) {
    if (input.next || input.restart) startOver(stage);
    return;
  }
  updatePlayer(dt);
  // Dibatasi per langkah supaya meluncur halus saat arena bos terbuka lagi
  cameraX = Math.max(cameraX, Math.min(centeredCamera(), cameraX + 8));
  if (stage === ENDLESS) {
    updateEndless();
    updateHappening(dt);
  }
  updateEnemies(dt);
  updateBoss(dt);
  updateBlocks(dt);
  updatePowerUps(dt);
  updateFireballs(dt);
  if (player.deadTime > 0) return;
  takePowerUps();
  takeHearts();
  hitEnemies();
  hitBoss();
  if (fires.some(touchesPlayer)) hurt();
  if (player.deadTime > 0) return;
  activateCheckpoints();
  collectCoins();
  won = finish !== undefined && !bossAlive() && touchesPlayer(finish);
  if (won) {
    saveWin();
    addConfetti(cameraX, screenWidth);
  }
}

function drawHud() {
  ctx.translate(0, -skyHeight);
  ctx.fillStyle = isNight() ? "#fff" : "#14161f";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(stage === ENDLESS ? `${distance()} m` : `Stage ${stage + 1}`, 16, 32);
  drawSprite(ctx, SPRITES.heart, { x: 112, y: 14, w: 24, h: 20 });
  ctx.fillText(`x${lives}`, 142, 32);
  drawSprite(ctx, SPRITES.coin, { x: 192, y: 14, w: 20, h: 20 });
  ctx.fillText(stage === ENDLESS ? runCoins : `${collectedCount()}/${coins.length}`, 218, 32);
  ctx.translate(0, skyHeight);

  drawCentered(() => drawBossHealth(ctx));
  if (stage === ENDLESS && !paused && !isGameOver()) drawHappening(ctx);

  const restartLabel = stage === ENDLESS ? "Mulai peta baru" : "Ulang stage ini";
  if (paused) {
    drawMessage("Jeda", touchMode ? "Ketuk layar: lanjut" : `[Esc] Lanjut    [R] ${restartLabel}    [Q] Ke menu`);
  } else if (won) {
    const isLast = stage === STAGES.length - 1;
    drawMessage(
      isLast ? "Tamat!" : `Stage ${stage + 1} selesai!`,
      touchMode
        ? `Ketuk layar: ${isLast ? "ke menu" : "lanjut"}`
        : `[Enter] ${isLast ? "Ke menu" : "Lanjut"}    [R] Ulang stage ini`,
    );
  } else if (isGameOver()) {
    drawMessage("Game Over", touchMode ? `Ketuk layar: ${restartLabel.toLowerCase()}` : `[Enter] ${restartLabel}    [Esc] Ke menu`);
  }
}

function resultText() {
  if (stage !== ENDLESS) return `Koin ${collectedCount()}/${coins.length}`;
  const coinText = `Koin +${runCoins}`;
  if (distance() > oldRecord) return `Jarak ${distance()} m, rekor baru!    ${coinText}`;
  return `Jarak ${distance()} m    Rekor ${oldRecord} m    ${coinText}`;
}

function drawMessage(title, help) {
  ctx.fillStyle = "rgba(20, 22, 31, 0.75)";
  ctx.fillRect(0, -skyHeight, screenWidth, VIEW_HEIGHT + skyHeight);
  drawCentered(() => {
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "bold 48px sans-serif";
    ctx.fillText(title, VIEW_WIDTH / 2, 210);
    ctx.font = "20px sans-serif";
    ctx.fillText(resultText(), VIEW_WIDTH / 2, 250);
    drawHint(ctx, help, 295, "20px sans-serif", "#fff");
  });
}

// Karakter di tengah layar, tapi kamera tidak keluar dari ujung level
function centeredCamera() {
  const centered = player.x + player.w / 2 - VIEW_WIDTH / 2;
  return Math.round(Math.max(0, Math.min(centered, levelWidth - VIEW_WIDTH)));
}

function draw() {
  updateButtons();
  drawBackground(ctx, screen === "menu" ? 0 : cameraX);
  if (screen === "menu") {
    drawMenuGround();
    drawCentered(drawMenu);
    return;
  }
  const shake = paused ? 0 : shakeTime * 30;
  const offsetX = -cameraX + Math.round((Math.random() - 0.5) * shake);
  const offsetY = Math.round((Math.random() - 0.5) * shake);
  ctx.save();
  ctx.translate(offsetX, offsetY);
  drawBoss(ctx); // di belakang tanah, supaya ujungnya kelihatan nancep
  drawLevel(ctx);
  drawBossTarget(ctx);
  drawWaves(ctx);
  drawBlocks(ctx);
  drawItems(ctx);
  drawEnemies(ctx);
  drawFireballs(ctx);
  drawPlayer(ctx);
  drawWater(ctx, cameraX);
  if (stage === ENDLESS) drawSauce(ctx);
  ctx.restore();
  drawHud();

  // Paling depan, supaya konfeti tidak ketutup layar menang
  ctx.save();
  ctx.translate(offsetX, offsetY);
  drawEffects(ctx);
  ctx.restore();
}

function loop(now) {
  // Dibatasi 0.1 detik supaya tidak lompat jauh setelah tab ditinggal
  accumulator += Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;
  while (accumulator >= STEP) {
    update(STEP);
    accumulator -= STEP;
  }
  draw();
  updateMusic();
  requestAnimationFrame(loop);
}

openMenu(progress.unlocked - 1);
requestAnimationFrame(loop);

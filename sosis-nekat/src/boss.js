// Dua bos: garpu raksasa (simbol B di peta) dan bakso gelinding (b, cuma di Mode Nekat).
// Arenanya selalu satu layar terakhir di peta.
const BOSS_GRAVITY = 1800;
const BOSS_BURY = 32; // sedalam ini garpunya nancep, jadi cukup pendek untuk diinjak
const DAZED_TIME = 0.8;
const MEATBALL_RADIUS = 28;
const WAVE_SPEED = 260;
const WAVE_DELAY = 0.3; // aba-aba sebelum gelombangnya jalan, selama ini belum melukai
// Makin sedikit nyawanya makin cepat. Baris terakhir cuma untuk Mode Nekat.
// hops = lompatan biasa sebelum satu lompatan yang nancep.
const FORK_MOODS = [
  { hops: 1, aimTime: 0.7, airTime: 0.95, stuckTime: 1.8 },
  { hops: 2, aimTime: 0.5, airTime: 0.85, stuckTime: 1.5 },
  { hops: 2, aimTime: 0.35, airTime: 0.75, stuckTime: 1.2 },
  { hops: 3, aimTime: 0.3, airTime: 0.68, stuckTime: 1.1 },
];
// hops = berapa kali mantul di tembok sebelum pusing
const MEATBALL_MOODS = [
  { hops: 0, aimTime: 0.8, speed: 260, stuckTime: 1.9 },
  { hops: 1, aimTime: 0.6, speed: 300, stuckTime: 1.6 },
  { hops: 1, aimTime: 0.5, speed: 340, stuckTime: 1.4 },
  { hops: 2, aimTime: 0.45, speed: 370, stuckTime: 1.3 },
];
const BOSS_TYPES = {
  B: { name: "GARPU RAKSASA", loseText: "Garpu kalah!", w: 44, h: 96, health: 3, maxHealth: 5, moods: FORK_MOODS },
  b: { name: "BAKSO GELINDING", loseText: "Bakso kalah!", w: 56, h: 56, health: 2, maxHealth: 2, moods: MEATBALL_MOODS },
};

let boss; // undefined kalau tidak ada bos

function loadBoss() {
  boss = undefined;
  const [tile] = [...findTiles("B"), ...findTiles("b")].sort((a, b) => b.x - a.x);
  if (!tile) return;
  const symbol = level[tile.y / TILE][tile.x / TILE];
  const type = BOSS_TYPES[symbol];
  const rage = stage === ENDLESS ? bossRage() : 0; // makin sering ketemu makin galak
  const fullHealth = Math.min(type.health + rage, type.maxHealth);
  const ground = tile.y + TILE;
  boss = {
    x: tile.x + (TILE - type.w) / 2, y: ground - type.h, w: type.w, h: type.h, vx: 0, vy: 0, type, rage,
    isMeatball: symbol === "b", ground, health: fullHealth, fullHealth, state: "waiting", time: 0, hopsLeft: 0, targetX: 0, waves: [],
  };
}

function bossAlive() {
  return boss !== undefined && boss.health > 0;
}

function bossMood() {
  const { moods } = boss.type;
  return moods[Math.min(boss.fullHealth - boss.health + boss.rage, moods.length - 1)];
}

function arenaLeft() {
  return levelWidth - VIEW_WIDTH;
}

function aimBoss() {
  boss.state = "aiming";
  boss.time = bossMood().aimTime;
}

function jumpBoss() {
  const { airTime } = bossMood();
  const wanted = player.x + player.w / 2 - boss.w / 2;
  boss.targetX = Math.max(arenaLeft(), Math.min(wanted, levelWidth - boss.w));
  boss.vx = (boss.targetX - boss.x) / airTime;
  boss.vy = (-BOSS_GRAVITY * airTime) / 2;
  boss.state = "jumping";
}

function landBoss() {
  boss.y = boss.ground - boss.h;
  shakeTime = 0.15;
  addDust(boss, 12);
  playSound("bossLand");
  if (boss.hopsLeft > 0) {
    boss.hopsLeft--;
    aimBoss();
  } else {
    boss.y += BOSS_BURY;
    boss.state = "stuck";
    boss.time = bossMood().stuckTime;
    addWaves();
  }
}

function rollBoss() {
  boss.vx = Math.sign(player.x + player.w / 2 - boss.x - boss.w / 2 || 1) * bossMood().speed;
  boss.state = "rolling";
}

function updateRolling(dt) {
  boss.x += boss.vx * dt;
  if (Math.random() < 20 * dt) addDust(boss, 1);
  const right = levelWidth - boss.w;
  if (boss.x > arenaLeft() && boss.x < right) return;
  boss.x = Math.max(arenaLeft(), Math.min(boss.x, right));
  shakeTime = 0.15;
  playSound("bossLand");
  if (boss.hopsLeft > 0) {
    boss.hopsLeft--;
    boss.vx *= -1;
  } else {
    boss.state = "dizzy";
    boss.time = bossMood().stuckTime;
  }
}

// Gelombang kejut ke kiri dan kanan tiap kali garpunya nancep, harus dilompati
function addWaves() {
  const center = boss.x + boss.w / 2 - 12;
  [-1, 1].forEach((dir) => {
    boss.waves.push({ x: center + dir * 24, y: boss.ground - 20, w: 24, h: 20, dir, delay: WAVE_DELAY });
  });
}

function updateWaves(dt) {
  boss.waves.forEach((wave) => {
    wave.delay -= dt;
    if (wave.delay <= 0) wave.x += wave.dir * WAVE_SPEED * dt;
  });
  boss.waves = boss.waves.filter((wave) => wave.x + wave.w > arenaLeft() && wave.x < levelWidth);
}

function updateBoss(dt) {
  if (!bossAlive()) return;
  updateWaves(dt);
  if (boss.state === "waiting") {
    if (cameraX < arenaLeft()) return; // mulai setelah layarnya terkunci di arena, supaya tidak ada tempat aman di luar
    boss.hopsLeft = bossMood().hops;
    aimBoss();
  }
  if (boss.state === "jumping") {
    boss.x += boss.vx * dt;
    boss.vy += BOSS_GRAVITY * dt;
    boss.y += boss.vy * dt;
    if (boss.vy > 0 && boss.y + boss.h >= boss.ground) landBoss();
    return;
  }
  if (boss.state === "rolling") {
    updateRolling(dt);
    return;
  }
  boss.time -= dt;
  if (boss.time > 0) return;
  if (boss.state === "aiming") {
    if (boss.isMeatball) rollBoss();
    else jumpBoss();
  } else {
    // Selesai nancep atau pusing: cabut dari tanah
    boss.y = boss.ground - boss.h;
    boss.hopsLeft = bossMood().hops;
    addDust(boss, 8);
    aimBoss();
  }
}

// Bos cuma bisa dilukai dengan diinjak saat nancep atau pusing
function hitBoss() {
  if (!bossAlive()) return;
  if (boss.waves.some((wave) => wave.delay <= 0 && touchesPlayer(wave))) hurt();
  if (boss.state === "dazed" || !touchesPlayer(boss)) return;
  const feetDepth = player.y + player.h - boss.y;
  const open = boss.state === "stuck" || boss.state === "dizzy";
  if (!open || player.vy <= 0 || feetDepth > STOMP_DEPTH) {
    if (boss.state !== "dizzy") hurt(); // bakso yang pusing aman disentuh dari samping
    return;
  }
  player.vy = -STOMP_BOUNCE;
  boss.health--;
  boss.state = "dazed";
  boss.time = DAZED_TIME;
  shakeTime = 0.25;
  addRing(boss);
  addBurst(boss, "#dfe6f2", 16);
  playSound("bossHit");
  if (boss.health === 0) {
    addBurst(boss, "#ffd23f", 40);
    addText(boss, boss.type.loseText);
    playSound("mustard");
    if (stage === ENDLESS) rewardBossWin();
  }
}

function drawBoss(ctx) {
  if (!bossAlive()) return;
  if (boss.state === "dazed" && Math.floor(boss.time * 12) % 2 === 1) return;
  // Bergetar saat ancang-ancang dan saat hampir lepas dari tanah
  const shaking = boss.state === "aiming" || ((boss.state === "stuck" || boss.state === "dizzy") && boss.time < 0.4);
  const wobble = shaking ? Math.round(Math.sin(animationTime() * 50) * 2) : 0;
  if (boss.isMeatball) drawMeatball(ctx, wobble);
  else drawSprite(ctx, SPRITES.boss, { ...boss, x: boss.x + wobble });

  // Petunjuk sampai pemain berhasil menginjaknya sekali
  if ((boss.state === "stuck" || boss.state === "dizzy") && boss.health === boss.fullHealth) {
    ctx.fillStyle = "#ffd23f";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    const y = boss.y - 16 + Math.sin(animationTime() * 10) * 4;
    const center = boss.x + boss.w / 2;
    const textX = Math.max(arenaLeft() + 40, Math.min(center, levelWidth - 40)); // tidak kepotong tepi layar
    ctx.strokeStyle = "#5e1c10";
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    [["Injak!", textX, y - 14], ["▼", center, y + 6]].forEach(([text, x, textY]) => {
      ctx.strokeText(text, x, textY);
      ctx.fillText(text, x, textY);
    });
  }
}

function drawMeatball(ctx, wobble) {
  const centerX = boss.x + boss.w / 2;
  ctx.save();
  ctx.translate(Math.round(centerX + wobble), boss.y + MEATBALL_RADIUS);
  if (boss.state === "rolling") ctx.rotate((boss.x - arenaLeft()) / MEATBALL_RADIUS);
  ctx.drawImage(SPRITES.meatball.image, -MEATBALL_RADIUS, -MEATBALL_RADIUS, boss.w, boss.h);
  ctx.restore();
  if (boss.state !== "dizzy") return;
  // Bintang pusing berputar di atas kepala
  for (let i = 0; i < 3; i++) {
    const angle = animationTime() * 5 + (i * Math.PI * 2) / 3;
    const x = centerX + Math.cos(angle) * 26;
    const y = boss.y - 4 + Math.sin(angle) * 6;
    shape(ctx, (p) => starPath(p, x, y, 5.5, angle), "#ffd84a", "#9a5c00", 1);
  }
}

// Tumbuh dari kecil selama aba-aba, lalu jalan setinggi penuh
function drawWaves(ctx) {
  if (!bossAlive()) return;
  boss.waves.forEach((wave) => {
    const height = wave.h * (1 - Math.max(0, wave.delay) / WAVE_DELAY);
    const center = wave.x + wave.w / 2;
    [["rgba(255, 90, 20, 0.35)", 1.3], ["#ff8c1a", 1], ["#ffe066", 0.65], ["#fffbe0", 0.35]].forEach(([color, scale]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(center, boss.ground, 15 * scale, (height + 3) * scale, 0, Math.PI, 0);
      ctx.fill();
    });
  });
}

// Tanda merah di tempat garpunya akan mendarat
function drawBossTarget(ctx) {
  if (!bossAlive() || boss.state !== "jumping") return;
  ctx.fillStyle = "rgba(255, 60, 60, 0.75)";
  ctx.beginPath();
  ctx.ellipse(boss.targetX + boss.w / 2, boss.ground + 3, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBossHealth(ctx) {
  if (!bossAlive() || boss.state === "waiting") return;
  ctx.textAlign = "center";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(boss.type.name, VIEW_WIDTH / 2, 68);
  const left = VIEW_WIDTH / 2 - boss.fullHealth * 31 + 2;
  for (let i = 0; i < boss.fullHealth; i++) {
    ctx.fillStyle = i < boss.health ? "#e8304a" : "rgba(0, 0, 0, 0.4)";
    ctx.beginPath();
    ctx.roundRect(left + i * 62, 78, 58, 12, 6);
    ctx.fill();
  }
}

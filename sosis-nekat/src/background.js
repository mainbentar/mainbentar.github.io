// Awan dan bukit bergeser lebih pelan dari kamera supaya terasa jauh
const CLOUDS = [
  { x: 60, y: 50, scale: 5 },
  { x: 380, y: 115, scale: 3.4 },
  { x: 640, y: 40, scale: 6 },
  { x: 900, y: 135, scale: 3.8 },
  { x: 1180, y: 65, scale: 4.6 },
];
const CLOUD_LOOP = 1450; // lebih lebar dari layar paling lebar (480 x 2,6)
const WATER_Y = 427; // sedikit di bawah rumput supaya jelas bukan pijakan
const RIDGE_WIDTH = 1000; // setelah selebar ini bukitnya berulang
const RIDGE_TOP = 200;
// y = tinggi rata-rata punggung bukit, waves = [jumlah gelombang, tinggi, geseran]
const RIDGES = [
  { day: ["#cfeaf0", "#b4dde0"], night: ["#454886", "#2c2f66"], speed: 0.1, y: 272, waves: [[2, 24, 1], [5, 10, 2]], trees: 0, treeAlpha: 1 },
  { day: ["#b2e3c4", "#8fcfb4"], night: ["#2f3f76", "#232a58"], speed: 0.2, y: 318, waves: [[3, 20, 0], [4, 9, 4]], trees: 16, treeSize: 8, treeAlpha: 0.5 },
  { day: ["#9bdb94", "#62b184"], night: ["#25506a", "#173049"], speed: 0.4, y: 366, waves: [[2, 16, 3], [5, 8, 1]], trees: 13, treeSize: 15, treeAlpha: 0.75 },
];

// Pohon brokoli
function paintBroccoli(c, x, y, size, night) {
  const [light, mid, dark, trunk] = night ? ["#3d7d80", "#25566a", "#173a50", "#2c4a63"] : ["#a4e07c", "#62b35c", "#3a8a50", "#b5d68c"];
  shape(c, (p) => { p.moveTo(x - size * 0.16, y + 4); p.lineTo(x - size * 0.2, y - size * 0.8); p.lineTo(x + size * 0.2, y - size * 0.8); p.lineTo(x + size * 0.16, y + 4); }, trunk, null);
  [[-0.55, -0.95, 0.45], [0.55, -0.95, 0.45], [-0.25, -1.35, 0.5], [0.3, -1.3, 0.48], [0, -0.95, 0.5]].forEach(([dx, dy, r]) => {
    oval(c, x + dx * size, y + dy * size, r * size, r * size, ballColor(c, x + dx * size, y + dy * size, r * size, light, mid, dark));
  });
}

function paintRidge({ day, night, y, waves, trees, treeSize, treeAlpha }, isDark) {
  const random = seededRandom(Math.round(y));
  const top = (x) => waves.reduce((sum, [count, tall, shift]) => sum + Math.sin((x * Math.PI * 2 * count) / RIDGE_WIDTH + shift) * tall, y - RIDGE_TOP);
  const height = 480 - RIDGE_TOP;
  return paintTexture(RIDGE_WIDTH, height, (c) => {
    c.globalAlpha = treeAlpha; // makin jauh makin samar
    for (let i = 0; i < trees; i++) {
      const x = ((i + random() * 0.8) * RIDGE_WIDTH) / trees;
      const size = treeSize * (0.75 + random() * 0.6);
      [x - RIDGE_WIDTH, x, x + RIDGE_WIDTH].forEach((left) => paintBroccoli(c, left, top(x), size, isDark));
    }
    c.globalAlpha = 1;
    const outline = new Path2D();
    // Mulai dan berakhir di luar gambar supaya garis tepinya tidak ikut kelihatan
    outline.moveTo(-10, height + 10);
    for (let x = -12; x <= RIDGE_WIDTH + 12; x += 4) outline.lineTo(x, top(x));
    outline.lineTo(RIDGE_WIDTH + 10, height + 10);
    c.fillStyle = blend(c, 0, y - RIDGE_TOP - 30, 0, y - RIDGE_TOP + 90, ...(isDark ? night : day));
    c.fill(outline);
    c.clip(outline);
    // Cahaya di punggung bukit dan bercak rumput yang samar
    c.strokeStyle = isDark ? "rgba(190, 210, 255, 0.2)" : "rgba(255, 255, 255, 0.55)";
    c.lineWidth = 5;
    c.stroke(outline);
    for (let i = 0; i < 260; i++) {
      const x = random() * RIDGE_WIDTH;
      const down = top(x) + 8 + random() * 90;
      shape(c, (p) => { p.moveTo(x, down); p.quadraticCurveTo(x + 5, down - 3, x + 10, down); }, null, i % 2 ? "rgba(255, 255, 255, 0.14)" : "rgba(20, 70, 70, 0.1)", 1.6);
    }
  });
}

// Dilukis waktu pertama kali dibutuhkan
const ridgeImages = {};
function ridgeImage(index, isDark) {
  return (ridgeImages[`${index}${isDark}`] ??= paintRidge(RIDGES[index], isDark));
}

function drawGlow(ctx, x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  // Memudar cepat lalu pelan, supaya tepi lingkarannya tidak kelihatan
  [[0, 0.6], [0.3, 0.32], [0.6, 0.1], [1, 0]].forEach(([at, alpha]) => glow.addColorStop(at, `rgba(${color}, ${alpha})`));
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawDaySky(ctx) {
  ctx.fillStyle = blend(ctx, 0, 0, 0, 400, "#4fb4ea", "#9bdcf3", "#fdf2d6");
  ctx.fillRect(0, -skyHeight, screenWidth, VIEW_HEIGHT + skyHeight);
  drawGlow(ctx, 620, 105, 170, "255, 244, 190");
  oval(ctx, 620, 105, 30, 30, ballColor(ctx, 620, 105, 32, "#fffdf0", "#fff0a8", "#ffd65c"));
}

// Langit malam: bintang berkedip dan bulan, diam di tempat karena jauh sekali
function drawNightSky(ctx) {
  const [top, bottom] = currentLook().sky ?? ["#10122e", "#4a3a7a"];
  ctx.fillStyle = blend(ctx, 0, 0, 0, VIEW_HEIGHT, top, bottom);
  ctx.fillRect(0, -skyHeight, screenWidth, VIEW_HEIGHT + skyHeight);

  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.55 + Math.sin(animationTime() * 2 + i * 1.7) * 0.4;
    const size = i % 7 === 0 ? 1.9 : 0.8 + (i % 3) * 0.3;
    oval(ctx, (i * 197) % screenWidth, (i * 83) % 290, size, size, "#fff");
  }
  ctx.globalAlpha = 1;

  drawGlow(ctx, 620, 105, 130, "255, 240, 190");
  oval(ctx, 620, 105, 36, 36, ballColor(ctx, 620, 105, 38, "#fffbe8", "#fff0bd", "#dcc27e"));
  [[608, 95, 8], [632, 112, 10], [612, 122, 5], [638, 90, 4]].forEach(([x, y, radius]) => {
    oval(ctx, x, y, radius, radius * 0.92, blend(ctx, x - radius, y - radius, x + radius, y + radius, "rgba(190, 160, 95, 0.6)", "rgba(240, 220, 165, 0.5)"));
  });
}

function drawBackground(ctx, camera) {
  const night = isNight();
  if (night) drawNightSky(ctx);
  else drawDaySky(ctx);

  ctx.globalAlpha = night ? 0.22 : 0.95;
  const { image, width, height } = SPRITES.cloud;
  CLOUDS.forEach(({ x, y, scale }) => {
    const moved = x - camera * 0.1 - animationTime() * 6;
    const loopX = ((moved % CLOUD_LOOP) + CLOUD_LOOP) % CLOUD_LOOP - 150;
    ctx.drawImage(image, loopX, y, width * scale, height * scale);
  });
  ctx.globalAlpha = 1;

  RIDGES.forEach(({ speed }, index) => {
    const offset = (camera * speed) % RIDGE_WIDTH;
    for (let x = -offset; x < screenWidth; x += RIDGE_WIDTH) {
      ctx.drawImage(ridgeImage(index, night), x, RIDGE_TOP, RIDGE_WIDTH, VIEW_HEIGHT - RIDGE_TOP);
    }
  });
}

// Air mengisi kolom yang tidak punya tanah. Digambar setelah pemain, jadi yang jatuh kelihatan tenggelam.
function drawWater(ctx, camera) {
  const bottomRow = level[level.length - 1];
  const firstCol = Math.floor(camera / TILE);
  const lastCol = firstCol + Math.ceil(screenWidth / TILE);
  for (let col = firstCol; col <= lastCol; col++) {
    if (bottomRow[col] !== ".") continue;
    let end = col;
    while (end <= lastCol && bottomRow[end] === ".") end++;
    drawPool(ctx, col * TILE, end * TILE);
    col = end;
  }
}

function drawPool(ctx, left, right) {
  const time = animationTime();
  const surface = (x) => WATER_Y + Math.sin(x * 0.06 + time * 3) * 2.5 + Math.sin(x * 0.025 - time * 1.7) * 1.5;
  const line = (p, down) => {
    for (let x = left; x <= right; x += 4) p.lineTo(x, surface(x) + down);
  };
  shape(ctx, (p) => { line(p, 0); p.lineTo(right, VIEW_HEIGHT); p.lineTo(left, VIEW_HEIGHT); }, blend(ctx, 0, WATER_Y, 0, VIEW_HEIGHT, "rgba(84, 190, 240, 0.85)", "rgba(28, 105, 190, 0.9)", "rgba(12, 48, 112, 0.95)"), null);
  shape(ctx, (p) => line(p, 4), null, "rgba(190, 238, 255, 0.35)", 3);
  shape(ctx, (p) => line(p, 0.5), null, "rgba(255, 255, 255, 0.9)", 2);
  for (let x = left + 6; x < right - 12; x += 22) {
    // Kilau yang bergeser pelan
    const glint = Math.sin(x * 0.9 + time * 1.5);
    if (glint > 0) {
      const y = WATER_Y + 15 + ((x * 7) % 24);
      shape(ctx, (p) => { p.moveTo(x, y); p.quadraticCurveTo(x + 5, y - 2.5, x + 10, y); }, null, `rgba(190, 235, 255, ${glint * 0.5})`, 1.6);
    }
  }
  for (let x = left + 10; x < right; x += TILE) {
    // Gelembung naik lalu mulai lagi dari bawah
    const rise = (time * 0.4 + x * 0.137) % 1;
    const bubbleX = x + ((x * 13) % 14);
    oval(ctx, bubbleX + Math.sin(time * 3 + x) * 1.5, VIEW_HEIGHT - rise * 42, 2, 2, "rgba(255, 255, 255, 0.25)", "rgba(230, 248, 255, 0.8)", 0.7);
  }
}

function addSplash(box) {
  addBurst({ x: box.x, y: WATER_Y, w: box.w, h: 0 }, "#9fd8ff", 24);
}

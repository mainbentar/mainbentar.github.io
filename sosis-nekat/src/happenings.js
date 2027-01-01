// Kejadian dadakan di Mode Nekat. Muncul acak di antara dua arena bos.
const HAPPENING_WARNING = 1.2; // detik aba-aba sebelum mulai
const HAPPENING_GAP = [70, 120]; // meter sampai kejadian berikutnya
const HAPPENINGS = {
  rain: { title: "HUJAN KOIN!", time: 5 },
  wind: { title: "ANGIN KENCANG!", time: 7 },
  sauce: { title: "SAUS TUMPAH, LARI!", time: 8 },
};
const RAIN_COINS_PER_SECOND = 4;
const RAIN_SPEED = 190;
const WIND_PUSH = 40;
const SAUCE_SPEED = 140;
const SAUCE_HEIGHT = 200;

let happening; // undefined kalau sedang tenang
let nextHappening; // posisi x pemicu kejadian berikutnya
let lastHappening;

function resetHappenings() {
  happening = undefined;
  lastHappening = undefined;
  planHappening();
}

function planHappening() {
  const [min, max] = HAPPENING_GAP;
  nextHappening = Math.max(farthest, player.x) + (min + Math.random() * (max - min)) * TILE;
}

function stopHappening() {
  if (!happening) return;
  happening = undefined;
  planHappening();
}

function startHappening() {
  const kind = pickRandom(Object.keys(HAPPENINGS).filter((name) => name !== lastHappening));
  lastHappening = kind;
  happening = { kind, warning: HAPPENING_WARNING, time: HAPPENINGS[kind].time, dir: pickRandom([-1, 1]), x: cameraX - 60 };
  playSound("warning");
}

function updateHappening(dt) {
  dropCoins(dt);
  const toArena = bossAlive() ? arenaLeft() - player.x : Infinity;
  if (!happening) {
    // Jangan mulai kalau keburu masuk arena
    if (player.x > nextHappening && player.onGround && toArena > 60 * TILE) startHappening();
    return;
  }
  if (toArena < 10 * TILE) {
    stopHappening();
    return;
  }
  if (happening.warning > 0) {
    happening.warning -= dt;
    return;
  }
  happening.time -= dt;
  if (happening.time <= 0) {
    stopHappening();
    return;
  }
  if (happening.kind === "rain" && Math.random() < RAIN_COINS_PER_SECOND * dt) {
    const x = cameraX + 250 + Math.random() * (VIEW_WIDTH - 200);
    coins.push({ x, y: -16, w: 16, h: 16, collected: false, falling: true });
  }
  if (happening.kind === "sauce") {
    // Tidak pernah ketinggalan jauh, jadi selalu kelihatan mengejar di tepi layar
    happening.x = Math.max(happening.x + SAUCE_SPEED * dt, cameraX - 40);
    if (player.x < happening.x && player.y + player.h > sauceTop()) hurt();
  }
}

function sauceTop() {
  return level.length * TILE - 64 - SAUCE_HEIGHT;
}

// Koin hujan jatuh sampai kena tanah dan bisa diambil di situ. Yang masuk air hilang.
function dropCoins(dt) {
  coins.forEach((coin) => {
    if (!coin.falling) return;
    coin.y += RAIN_SPEED * dt;
    if (isSolid(Math.floor((coin.x + 8) / TILE), Math.floor((coin.y + coin.h + 6) / TILE))) coin.falling = false;
  });
  coins = coins.filter((coin) => coin.y < VIEW_HEIGHT);
}

function windPush() {
  const blowing = stage === ENDLESS && happening?.kind === "wind" && happening.warning <= 0;
  return blowing ? happening.dir * WIND_PUSH : 0;
}

function drawSauce(ctx) {
  if (happening?.kind !== "sauce" || happening.warning > 0) return;
  const top = sauceTop();
  const back = cameraX - 20;
  // Tepi depannya bergelombang dan atasnya membulat ke belakang
  const edge = (y) => happening.x + Math.sqrt(Math.min(1, (y - top) / 60)) * 30 - 30 + Math.sin(y * 0.05 + animationTime() * 8) * 6;
  const front = (p, inset) => {
    for (let y = top; y <= VIEW_HEIGHT + 8; y += 6) p.lineTo(edge(y) - inset, y);
  };
  const color = blend(ctx, happening.x - 130, 0, happening.x, 0, "#8f0d18", "#c81e24", "#ee4a35");
  shape(ctx, (p) => { p.moveTo(back, top); front(p, 0); p.lineTo(back, VIEW_HEIGHT + 8); }, color, null);
  shape(ctx, (p) => front(p, 3), null, "rgba(255, 150, 110, 0.9)", 4);
  shape(ctx, (p) => front(p, 14), null, "rgba(255, 190, 160, 0.3)", 3);
  // Biji cabai ikut terbawa
  for (let i = 0; i < 14; i++) {
    const y = top + 18 + ((i * 53) % 220);
    const x = happening.x - 30 - ((i * 37) % 110);
    oval(ctx, x, y + Math.sin(animationTime() * 4 + i) * 3, 2.6, 1.8, "#ffe0a0", "rgba(110, 20, 10, 0.5)", 0.6, i);
  }
}

function drawHappening(ctx) {
  if (!happening) return;
  if (happening.kind === "wind" && happening.warning <= 0) {
    for (let i = 0; i < 16; i++) {
      const travelled = i * 137 + animationTime() * (500 + (i % 4) * 90);
      const x = travelled % (screenWidth + 120);
      const left = happening.dir > 0 ? x - 120 : screenWidth - x;
      const long = 60 + (i % 3) * 30;
      const y = 60 + ((i * 71) % 330);
      const fade = ["rgba(255, 255, 255, 0)", "rgba(255, 255, 255, 0.8)"];
      if (happening.dir < 0) fade.reverse();
      shape(ctx, (p) => { p.moveTo(left, y); p.quadraticCurveTo(left + long / 2, y - 5, left + long, y); }, null, blend(ctx, left, 0, left + long, 0, ...fade), 2.5);
    }
  }
  if (happening.warning <= 0 || Math.floor(happening.warning * 8) % 3 === 0) return; // berkedip
  const { title } = HAPPENINGS[happening.kind];
  const arrow = happening.dir > 0 ? "▶" : "◀";
  ctx.font = "bold 34px sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#14161f";
  ctx.fillStyle = "#ffd23f";
  const text = happening.kind === "wind" ? `${title} ${arrow}` : title;
  ctx.strokeText(text, screenWidth / 2, 130);
  ctx.fillText(text, screenWidth / 2, 130);
}

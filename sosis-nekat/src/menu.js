const SAVE_KEY = "kotak-nekat"; // nama lama game, jangan diganti supaya progres pemain tidak hilang
const CARD = { w: 140, h: 100, gap: 15, y: 190 };
const ENDLESS_BUTTON = { x: 20, y: 304, w: 570, h: 46 };
const SHOP_BUTTON = { x: 605, y: 304, w: 175, h: 46 };
const SHOP = "shop";

let screen = "menu"; // "menu" atau "play"
let selected = 0; // nomor stage, ENDLESS, atau SHOP
const progress = loadProgress();

// unlocked = jumlah stage yang terbuka, bestCoins = rekor koin tiap stage yang sudah tamat,
// bestDistance = rekor meter di Mode Nekat, wallet = koin yang belum dibelanjakan,
// hats dan costumes = barang toko yang sudah dibeli, hat dan costume = yang sedang dipakai
function newProgress() {
  return { unlocked: 1, bestCoins: [], bestDistance: 0, wallet: 0, hats: [], hat: null, costumes: [], costume: null };
}

function loadProgress() {
  try {
    const saved = { ...newProgress(), ...JSON.parse(localStorage.getItem(SAVE_KEY)) };
    // Yang dulu sudah tamat stage terakhir langsung dapat stage baru
    saved.unlocked = Math.max(saved.unlocked, Math.min(saved.bestCoins.length + 1, STAGES.length));
    return saved;
  } catch {
    return newProgress(); // penyimpanan diblokir browser atau datanya rusak
  }
}

function saveWin() {
  progress.unlocked = Math.max(progress.unlocked, Math.min(stage + 2, STAGES.length));
  progress.bestCoins[stage] = Math.max(progress.bestCoins[stage] ?? 0, collectedCount());
  saveProgress();
}

function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // tidak bisa menyimpan: progres tetap berlaku sampai halaman ditutup
  }
}

function openMenu(index) {
  saveDistance();
  screen = "menu";
  shopOpen = false;
  paused = false;
  selected = index;
}

// Pakai event langsung (bukan input) supaya satu pencetan dihitung sekali
window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  if (screen === "play") {
    if (won || isGameOver()) {
      if (event.code === "Escape") openMenu(stage);
    } else if (event.code === "Escape") {
      paused = !paused;
    } else if (paused) {
      if (event.code === "Enter") paused = false;
      if (event.code === "KeyR" && !event.ctrlKey && !event.metaKey) startOver(stage);
      if (event.code === "KeyQ") openMenu(stage);
    }
    return;
  }
  if (shopOpen) {
    shopKey(event.code);
    return;
  }
  const action = KEY_MAP[event.code];
  const choices = [...STAGES.keys(), ENDLESS, SHOP];
  const position = choices.indexOf(selected);
  if (action === "left") selected = choices[Math.max(0, position - 1)];
  if (action === "right") selected = choices[Math.min(choices.length - 1, position + 1)];
  if (action === "next" || action === "jump") playSelected();
});

function playSelected() {
  if (selected === SHOP) openShop();
  else if (selected === ENDLESS || selected < progress.unlocked) startOver(selected);
}

function isInside(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

function cardX(index) {
  const totalWidth = STAGES.length * (CARD.w + CARD.gap) - CARD.gap;
  return (VIEW_WIDTH - totalWidth) / 2 + index * (CARD.w + CARD.gap);
}

function tapMenu(x, y) {
  if (shopOpen) {
    tapShop(x, y);
    return;
  }
  const index = STAGES.findIndex((_, i) => isInside({ ...CARD, x: cardX(i) }, x, y));
  if (isInside(ENDLESS_BUTTON, x, y)) selected = ENDLESS;
  else if (isInside(SHOP_BUTTON, x, y)) selected = SHOP;
  else if (index !== -1) selected = index;
  else return;
  playSelected();
}

function countCoins(map) {
  return map.join("").replace(/[^o?]/g, "").length;
}

// Kartu dan tombol di menu. Yang dipilih diberi bingkai.
function drawPanel({ x, y, w, h }, [light, dark], isSelected = false) {
  shape(ctx, (p) => p.roundRect(x, y + 4, w, h, 12), "rgba(20, 30, 50, 0.25)", null);
  shape(ctx, (p) => p.roundRect(x, y, w, h, 12), blend(ctx, 0, y, 0, y + h, light, dark), isSelected ? "#e4572e" : "rgba(255, 255, 255, 0.7)", isSelected ? 6 : 1.5);
}

function drawTitle(text, y, size) {
  ctx.font = `bold ${size}px sans-serif`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#5e1c10";
  ctx.lineWidth = size / 5;
  ctx.strokeText(text, VIEW_WIDTH / 2, y + 2);
  ctx.fillStyle = blend(ctx, 0, y - size * 0.75, 0, y, "#fff3a0", "#ffb52e", "#f0642a");
  ctx.fillText(text, VIEW_WIDTH / 2, y);
}

function drawMenuGround() {
  for (let col = 0; col < screenWidth / TILE; col++) {
    drawGround(ctx, "day", col, 13, { top: true });
    drawGround(ctx, "day", col, 14, {});
  }
}

function drawMenu() {
  if (shopOpen) {
    drawShop();
    return;
  }
  drawHero(ctx, SPRITES.hero.big.stand, { x: 120, y: 368, w: 24, h: 48 }, progress);
  drawSprite(ctx, SPRITES.enemy[0], { x: 600, y: 392, w: 28, h: 24 });
  drawWalkingFire(ctx, { x: 660, y: 392, w: 28, h: 24 });

  ctx.textAlign = "center";
  drawTitle("SOSIS NEKAT", 120, 68);
  const help = touchMode ? "Ketuk stage buat main" : "[Left][Right] Pilih stage    [Enter] Main";
  drawHint(ctx, help, 168, "18px sans-serif", "#14161f");
  if (!touchMode) {
    drawHint(ctx, "[Left][Right] / [A][D] Gerak    [Space] Lompat    [F] Tembak", 382, "16px sans-serif", "#14161f");
  }
  ctx.textAlign = "center";

  STAGES.forEach(({ map }, index) => {
    const x = cardX(index);
    const center = x + CARD.w / 2;
    const locked = index >= progress.unlocked;
    const best = progress.bestCoins[index];

    drawPanel({ ...CARD, x }, locked ? ["#a3adbf", "#7f899c"] : ["#ffffff", "#ffeecb"], index === selected);
    ctx.fillStyle = "#14161f";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText(`Stage ${index + 1}`, center, CARD.y + 43);
    ctx.font = "14px sans-serif";
    let status = "Belum tamat";
    if (locked) status = `Tamatin stage ${index} dulu`;
    else if (best !== undefined) status = `Rekor koin: ${best}/${countCoins(map)}`;
    ctx.fillText(status, center, CARD.y + 73);
  });

  const { x, y, w, h } = ENDLESS_BUTTON;
  drawPanel(ENDLESS_BUTTON, ["#ffe68a", "#ffbe1f"], selected === ENDLESS);
  ctx.fillStyle = "#14161f";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Mode Nekat", x + 20, y + 32);
  ctx.font = "16px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Peta acak tanpa akhir", x + w / 2, y + 29);
  ctx.textAlign = "right";
  ctx.fillText(progress.bestDistance > 0 ? `Rekor: ${progress.bestDistance} m` : "Belum ada rekor", x + w - 20, y + 29);

  drawPanel(SHOP_BUTTON, ["#ffffff", "#ffeecb"], selected === SHOP);
  ctx.fillStyle = "#14161f";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Toko", SHOP_BUTTON.x + 20, SHOP_BUTTON.y + 30);
  drawWallet(SHOP_BUTTON.x + 88, SHOP_BUTTON.y + 30);
}

// Toko, dibuka dari menu. Semua koin yang diambil masuk dompet dan cuma bisa dipakai di sini.
const SHOP_CARD = { w: 100, h: 200, gap: 10, y: 120 };
const SHOP_BACK = { x: 330, y: 366, w: 140, h: 40 };
const SHOP_TABS = [
  { kind: "hat", name: "Topi", x: 255, y: 76, w: 140, h: 32 },
  { kind: "costume", name: "Kostum", x: 405, y: 76, w: 140, h: 32 },
];
// kind = nama tempat menyimpannya di progress: hat dan hats, costume dan costumes
const SHOP_ITEMS = [
  ...[{ id: null, name: "Tanpa topi", price: 0 }, ...HATS].map((item) => ({ ...item, kind: "hat" })),
  ...[{ id: null, name: "Polos", price: 0 }, ...COSTUMES].map((item) => ({ ...item, kind: "costume" })),
];

let shopOpen = false;
let shopSelected = 0; // urutan di SHOP_ITEMS. Bagian yang tampil mengikuti barang yang dipilih.

function earnCoin() {
  progress.wallet++;
  saveProgress();
}

function openShop() {
  shopOpen = true;
  selectWorn("hat");
}

function selectWorn(kind) {
  shopSelected = SHOP_ITEMS.findIndex((item) => item.kind === kind && item.id === progress[kind]);
}

function shownItems() {
  return SHOP_ITEMS.filter(({ kind }) => kind === SHOP_ITEMS[shopSelected].kind);
}

function ownsItem({ id, kind }) {
  return id === null || progress[`${kind}s`].includes(id);
}

// Beli kalau belum punya, lalu langsung dipakai
function useSelectedItem() {
  const item = SHOP_ITEMS[shopSelected];
  if (!ownsItem(item)) {
    if (progress.wallet < item.price) {
      playSound("crack");
      return;
    }
    progress.wallet -= item.price;
    progress[`${item.kind}s`].push(item.id);
    playSound("powerUp");
  }
  progress[item.kind] = item.id;
  saveProgress();
}

function shopKey(code) {
  const action = KEY_MAP[code];
  if (code === "Escape") shopOpen = false;
  if (action === "left") shopSelected = Math.max(0, shopSelected - 1);
  if (action === "right") shopSelected = Math.min(SHOP_ITEMS.length - 1, shopSelected + 1);
  if (action === "next" || action === "jump") useSelectedItem();
}

function shopCardX(index) {
  const totalWidth = shownItems().length * (SHOP_CARD.w + SHOP_CARD.gap) - SHOP_CARD.gap;
  return (VIEW_WIDTH - totalWidth) / 2 + index * (SHOP_CARD.w + SHOP_CARD.gap);
}

// Ketukan pertama memilih, ketukan kedua membeli atau memakai, supaya tidak kebeli tanpa sengaja
function tapShop(x, y) {
  if (isInside(SHOP_BACK, x, y)) {
    shopOpen = false;
    return;
  }
  const tab = SHOP_TABS.find((box) => isInside(box, x, y));
  if (tab) selectWorn(tab.kind);
  const item = shownItems().find((_, i) => isInside({ ...SHOP_CARD, x: shopCardX(i) }, x, y));
  if (!item) return;
  const index = SHOP_ITEMS.indexOf(item);
  if (index === shopSelected) useSelectedItem();
  shopSelected = index;
}

function drawShop() {
  drawTitle("TOKO", 58, 42);
  drawWallet(24, 44);

  const help = touchMode ? "Ketuk buat pilih, ketuk lagi buat beli atau pakai" : "[Left][Right] Pilih    [Enter] Beli / pakai    [Esc] Kembali";
  drawHint(ctx, help, 350, "18px sans-serif", "#14161f");

  const chosen = SHOP_ITEMS[shopSelected];
  SHOP_TABS.forEach((tab) => {
    const open = tab.kind === chosen.kind;
    drawPanel(tab, open ? ["#ffe68a", "#ffbe1f"] : ["#e6ecf5", "#b9c5d8"]);
    ctx.fillStyle = "#14161f";
    ctx.textAlign = "center";
    ctx.font = `${open ? "bold " : ""}17px sans-serif`;
    ctx.fillText(tab.name, tab.x + tab.w / 2, tab.y + 22);
  });

  shownItems().forEach((item, index) => {
    const x = shopCardX(index);
    const center = x + SHOP_CARD.w / 2;
    const owned = ownsItem(item);
    drawPanel({ ...SHOP_CARD, x }, owned ? ["#ffffff", "#ffeecb"] : ["#e6ecf5", "#b9c5d8"], item === chosen);
    ctx.save();
    ctx.translate(center, SHOP_CARD.y + 138);
    ctx.scale(2, 2);
    drawHero(ctx, SPRITES.hero.big.stand, { x: -12, y: -48, w: 24, h: 48 }, { ...progress, [item.kind]: item.id }); // dicoba bareng yang sedang dipakai
    ctx.restore();

    ctx.fillStyle = "#14161f";
    ctx.textAlign = "center";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(item.name, center, SHOP_CARD.y + 162);
    ctx.font = "14px sans-serif";
    if (owned) {
      ctx.fillText(item.id === progress[item.kind] ? "Dipakai" : "Punya", center, SHOP_CARD.y + 186);
    } else if (item === chosen && progress.wallet < item.price) {
      ctx.fillText(`Kurang ${item.price - progress.wallet}`, center, SHOP_CARD.y + 186);
    } else {
      drawSprite(ctx, SPRITES.coin, { x: center - 26, y: SHOP_CARD.y + 171, w: 20, h: 20 });
      ctx.fillText(item.price, center + 12, SHOP_CARD.y + 186);
    }
  });

  drawPanel(SHOP_BACK, ["#ffffff", "#ffeecb"]);
  ctx.fillStyle = "#14161f";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("Kembali", SHOP_BACK.x + SHOP_BACK.w / 2, SHOP_BACK.y + 26);
}

function drawWallet(x, y) {
  drawSprite(ctx, SPRITES.coin, { x, y: y - 17, w: 20, h: 20 });
  ctx.fillStyle = "#14161f";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(progress.wallet, x + 27, y);
}

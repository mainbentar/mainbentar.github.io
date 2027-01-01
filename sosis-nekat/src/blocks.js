const BUMP_TIME = 0.15;

let blocks;

function loadBlocks() {
  blocks = [];
  addBlocks(0);
}

function addBlocks(fromCol) {
  const added = [
    ...findTiles("?", fromCol).map((tile) => ({ ...tile, content: "coin", used: false, bump: 0 })),
    ...findTiles("!", fromCol).map((tile) => ({ ...tile, content: "bun", used: false, bump: 0 })),
  ];
  // Koin di dalam blok ikut dihitung di total koin
  added.filter((block) => block.content === "coin").forEach((block) => {
    block.coin = { x: block.x + 8, y: block.y - 24, w: 16, h: 16, collected: false, inBlock: true };
    coins.push(block.coin);
  });
  blocks.push(...added);
}

// Dipanggil saat kepala player mentok. Kalau kena dua blok, pilih yang paling dekat ke tengah kepala.
function bumpBlock() {
  const center = player.x + player.w / 2;
  const distance = (block) => Math.abs(block.x + block.w / 2 - center);
  const [block] = blocks
    .filter((b) => !b.used && b.y + b.h === player.y && b.x < player.x + player.w && b.x + b.w > player.x)
    .sort((a, b) => distance(a) - distance(b));
  if (!block) return;

  block.used = true;
  block.bump = BUMP_TIME;
  if (block.content === "coin") {
    collectCoin(block.coin);
    addPoppedCoin(block.coin);
  } else {
    addMovingBun(block);
    playSound("sprout");
  }
}

function updateBlocks(dt) {
  blocks.forEach((block) => { block.bump = Math.max(0, block.bump - dt); });
}

function refillBunBlocks() {
  blocks.forEach((block) => {
    if (block.content === "bun") block.used = false;
  });
}

function drawBlocks(ctx) {
  blocks.forEach((block) => {
    const y = block.y - Math.sin((block.bump / BUMP_TIME) * Math.PI) * 8;
    drawSprite(ctx, block.used ? SPRITES.emptyBox : SPRITES.box, { ...block, y });
    if (block.used) return;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.12 + Math.sin(animationTime() * 4) * 0.12})`; // berkilau selama masih ada isinya
    ctx.beginPath();
    ctx.roundRect(block.x + 1, y + 1, block.w - 2, block.h - 2, 4);
    ctx.fill();
  });
}

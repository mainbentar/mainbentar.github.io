// Tekstur tanah dan rumput. Dilukis sekali dan bisa disambung terus tanpa kelihatan batasnya.
const TEXTURE_WIDTH = 256;
const SOIL_HEIGHT = 128;
const GRASS_HEIGHT = 26;
const GRASS_RISE = 7; // ujung rumput setinggi ini di atas pijakan
const GROUND_COLORS = {
  day: { soil: "#96592f", light: "205, 145, 90", dark: "70, 34, 12", stone: ["#c9ab8c", "#7c6048"], grass: ["#b4ea6e", "#62b848", "#2f7d34"], flowers: ["#ffffff", "#ffd84a", "#ff9fb8"] },
  night: { soil: "#54425f", light: "150, 125, 175", dark: "24, 14, 38", stone: ["#9a8bb0", "#4d4060"], grass: ["#7fe0a4", "#35906a", "#1a5547"], flowers: ["#bfe8ff"] },
};

// Kanvas dalam ukuran layar, dilukis 2x lebih tajam
function paintTexture(width, height, paint) {
  const image = document.createElement("canvas");
  image.width = width * 2;
  image.height = height * 2;
  const c = image.getContext("2d");
  c.scale(2, 2);
  c.lineCap = "round";
  paint(c);
  return image;
}

function paintSoil({ soil, light, dark, stone }) {
  const random = seededRandom(11);
  // Yang melewati tepi muncul lagi di sisi seberangnya
  const wrapped = (c, x, y, paint) => {
    [-TEXTURE_WIDTH, 0, TEXTURE_WIDTH].forEach((dx) => [-SOIL_HEIGHT, 0, SOIL_HEIGHT].forEach((dy) => paint(x + dx, y + dy)));
  };
  const image = paintTexture(TEXTURE_WIDTH, SOIL_HEIGHT, (c) => {
    c.fillStyle = soil;
    c.fillRect(0, 0, TEXTURE_WIDTH, SOIL_HEIGHT);
    for (let i = 0; i < 70; i++) {
      const r = 8 + random() * 20;
      const tone = i % 2 ? light : dark;
      wrapped(c, random() * TEXTURE_WIDTH, random() * SOIL_HEIGHT, (x, y) => {
        const glow = c.createRadialGradient(x, y, 0, x, y, r);
        glow.addColorStop(0, `rgba(${tone}, 0.16)`);
        glow.addColorStop(1, `rgba(${tone}, 0)`);
        c.fillStyle = glow;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      });
    }
    for (let i = 0; i < 900; i++) {
      c.fillStyle = `rgba(${i % 2 ? light : dark}, ${0.15 + random() * 0.3})`;
      c.beginPath();
      c.arc(random() * TEXTURE_WIDTH, random() * SOIL_HEIGHT, 0.3 + random() * 0.7, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 26; i++) {
      const r = 1.6 + random() * 3.4;
      const turn = random() * 3;
      wrapped(c, random() * TEXTURE_WIDTH, random() * SOIL_HEIGHT, (x, y) => {
        oval(c, x + 0.6, y + 1, r * 1.35, r, `rgba(${dark}, 0.5)`, null, 0, turn);
        oval(c, x, y, r * 1.3, r * 0.95, blend(c, x, y - r, x, y + r, ...stone), null, 0, turn);
      });
    }
  });
  const pattern = image.getContext("2d").createPattern(image, "repeat");
  pattern.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, 0, 0]));
  return pattern;
}

function paintGrass({ grass: [light, mid, dark], flowers }) {
  const random = seededRandom(5);
  return paintTexture(TEXTURE_WIDTH, GRASS_HEIGHT, (c) => {
    // Karpet rumput, bawahnya menjuntai tidak rata
    const wave = (x) => GRASS_RISE + 8 + Math.sin((x * Math.PI * 2 * 9) / TEXTURE_WIDTH) * 1.6 + Math.sin((x * Math.PI * 2 * 21) / TEXTURE_WIDTH) * 1.4;
    shape(c, (p) => {
      p.moveTo(0, GRASS_RISE);
      p.lineTo(TEXTURE_WIDTH, GRASS_RISE);
      for (let x = TEXTURE_WIDTH; x >= 0; x -= 2) p.lineTo(x, wave(x));
    }, blend(c, 0, GRASS_RISE, 0, GRASS_RISE + 11, light, mid, dark), null);
    const blade = (x, y, tall, lean, color) => {
      [x - TEXTURE_WIDTH, x, x + TEXTURE_WIDTH].forEach((left) => {
        shape(c, (p) => {
          p.moveTo(left - 1.1, y);
          p.quadraticCurveTo(left - 0.4 + lean * 0.3, y - tall * 0.6, left + lean, y - tall);
          p.quadraticCurveTo(left + 0.8 + lean * 0.3, y - tall * 0.5, left + 1.1, y);
        }, color, null);
      });
    };
    for (let i = 0; i < 150; i++) {
      const x = random() * TEXTURE_WIDTH;
      blade(x, wave(x) - 1, -2 - random() * 4, (random() - 0.5) * 2, random() < 0.5 ? dark : mid);
    }
    for (let i = 0; i < 190; i++) {
      blade(random() * TEXTURE_WIDTH, GRASS_RISE + 1 + random() * 5, 3 + random() * 4, (random() - 0.5) * 4, [light, mid, mid, dark][i % 4]);
    }
    for (let i = 0; i < 7; i++) {
      const x = 8 + random() * (TEXTURE_WIDTH - 16);
      const y = GRASS_RISE + 1 + random() * 4;
      const color = flowers[i % flowers.length];
      for (let petal = 0; petal < 5; petal++) oval(c, x + Math.cos(petal * 1.26) * 1.2, y + Math.sin(petal * 1.26) * 1.2, 0.9, 0.9, color);
      oval(c, x, y, 0.7, 0.7, "#f0a020");
    }
  });
}

const GROUND = Object.fromEntries(Object.entries(GROUND_COLORS).map(([name, colors]) => [name, { soil: paintSoil(colors), grass: paintGrass(colors) }]));

// Satu petak tanah. open = sisi yang tidak menempel ke tanah lain.
// Tiap bentuk dilukis sekali lalu ditempel ulang. Teksturnya berulang tiap 8 kolom dan 4 baris.
const groundTiles = {};
function drawGround(ctx, look, col, row, open) {
  const { top, right, bottom, left } = open;
  const key = [look, col % 8, row % 4, top, right, bottom, left].join();
  groundTiles[key] ??= paintTexture(TILE + 6, TILE + GRASS_RISE, (c) => {
    c.translate(3 - (col % 8) * TILE, GRASS_RISE - (row % 4) * TILE);
    paintGround(c, GROUND[look], col % 8, row % 4, open);
  });
  ctx.drawImage(groundTiles[key], col * TILE - 3, row * TILE - GRASS_RISE, TILE + 6, TILE + GRASS_RISE);
}

// Sudut yang terbuka dibulatkan dan tepinya digelapkan
function paintGround(ctx, { soil, grass }, col, row, open) {
  const x = col * TILE;
  const y = row * TILE;
  const corner = (a, b, radius) => (open[a] && open[b] ? radius : 0);
  ctx.beginPath();
  ctx.roundRect(x, y, TILE, TILE, [corner("top", "left", 8), corner("top", "right", 8), corner("bottom", "right", 9), corner("bottom", "left", 9)]);
  ctx.fillStyle = soil;
  ctx.fill();
  const shadow = (x0, y0, x1, y1, from, to) => {
    ctx.fillStyle = blend(ctx, x0, y0, x1, y1, `rgba(20, 8, 20, ${from})`, `rgba(20, 8, 20, ${to})`);
    ctx.fill();
  };
  shadow(0, y, 0, y + TILE, open.top ? 0 : 0.2, 0.2);
  if (open.bottom) shadow(0, y + TILE - 12, 0, y + TILE, 0, 0.45);
  if (open.left) shadow(x, 0, x + 7, 0, 0.3, 0);
  if (open.right) shadow(x + TILE - 10, 0, x + TILE, 0, 0, 0.45);
  if (!open.top) return;

  // Rumputnya lebih lebar sedikit di ujung pijakan
  const left = open.left ? 3 : 0;
  const width = TILE + left + (open.right ? 3 : 0);
  ctx.save();
  if (width > TILE) {
    ctx.beginPath();
    ctx.roundRect(x - left, y - GRASS_RISE, width, GRASS_HEIGHT, [open.left ? 9 : 0, open.right ? 9 : 0, open.right ? 10 : 0, open.left ? 10 : 0]);
    ctx.clip();
  }
  const source = col * TILE * 2;
  ctx.drawImage(grass, source, 0, TILE * 2, GRASS_HEIGHT * 2, x - left, y - GRASS_RISE, width, GRASS_HEIGHT);
  ctx.restore();
}

// Bayangan di tanah tepat di bawah kaki, makin tinggi makin samar
function drawShadow(ctx, box) {
  const center = box.x + box.w / 2;
  const col = Math.floor(center / TILE);
  let row = Math.max(0, Math.floor((box.y + box.h) / TILE));
  while (row < level.length && !isSolid(col, row)) row++;
  if (row >= level.length) return;
  const strength = 1 - (row * TILE - box.y - box.h) / 170;
  if (strength <= 0) return;
  ctx.fillStyle = `rgba(10, 5, 20, ${0.32 * strength})`;
  ctx.beginPath();
  ctx.ellipse(center, row * TILE + 2, box.w * (0.35 + 0.3 * strength), 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

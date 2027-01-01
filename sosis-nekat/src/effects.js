// Efek visual saja, tidak memengaruhi permainan
const PARTICLE_GRAVITY = 700;

let effects = [];
let shakeTime = 0;

function addBurst(box, color, count = 10) {
  for (let i = 0; i < count; i++) {
    effects.push({
      type: "particle",
      x: box.x + box.w / 2,
      y: box.y + box.h / 2,
      vx: (Math.random() - 0.5) * 320,
      vy: -Math.random() * 280,
      gravity: PARTICLE_GRAVITY,
      size: 6,
      color,
      life: 0.5,
    });
  }
}

// Percikan kecil yang melayang pelan: debu, jejak bola api, kilau mustard
function addPuff(x, y, color, vx = 0, vy = 0) {
  effects.push({ type: "particle", x, y, vx, vy, gravity: 0, size: 5, color, life: 0.3 });
}

function addDust(box, count) {
  for (let i = 0; i < count; i++) {
    const side = Math.random() - 0.5;
    addPuff(box.x + box.w / 2 + side * box.w, box.y + box.h - 3, "#f1e4cf", side * 120, -Math.random() * 40);
  }
}

function addRing(box) {
  effects.push({ type: "ring", x: box.x + box.w / 2, y: box.y + box.h / 2, vx: 0, vy: 0, life: 0.4 });
}

function addPoppedCoin(coin) {
  effects.push({ ...coin, type: "coin", vx: 0, vy: -330, gravity: 1100, life: 0.5 });
}

function addConfetti(left, width) {
  const colors = ["#e8304a", "#ffd23f", "#2b59c3", "#4a9a3a", "#ffffff"];
  for (let i = 0; i < 120; i++) {
    effects.push({
      type: "particle",
      x: left + Math.random() * width,
      y: -Math.random() * 250,
      vx: (Math.random() - 0.5) * 80,
      vy: 100 + Math.random() * 120,
      gravity: 30,
      size: 7,
      paper: true,
      color: colors[i % colors.length],
      life: 4,
    });
  }
}

// icon (boleh kosong) = gambar kecil di kanan tulisan
function addText(box, text, icon) {
  effects.push({ type: "text", x: box.x + box.w / 2, y: box.y, vx: 0, vy: -50, text, icon, life: 1 });
}

function addSquashed(enemy) {
  const sprite = enemy.kind ? SPRITES[enemy.kind][0] : SPRITES.enemy[0];
  effects.push({ type: "squashed", sprite, x: enemy.x, y: enemy.y + enemy.h - 7, w: enemy.w, vx: 0, vy: 0, life: 0.35 });
}

function updateEffects(dt) {
  shakeTime = Math.max(0, shakeTime - dt);
  effects.forEach((effect) => {
    if (effect.gravity) effect.vy += effect.gravity * dt;
    effect.x += effect.vx * dt;
    effect.y += effect.vy * dt;
    effect.life -= dt;
  });
  effects = effects.filter((effect) => effect.life > 0);
}

// Butiran bulat yang mengecil, atau kertas konfeti yang berputar
function drawParticle(ctx, { x, y, size, color, life, paper }) {
  if (!paper) {
    const radius = (size / 2) * Math.min(1, life * 4);
    oval(ctx, x, y, radius, radius, color);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(life * 3 + x * 0.05);
  ctx.scale(1, Math.cos(life * 7 + x));
  ctx.fillStyle = color;
  ctx.fillRect(-size / 2, -size / 2, size, size * 0.7);
  ctx.restore();
}

function drawEffects(ctx) {
  effects.forEach((effect) => {
    if (effect.type === "particle") {
      drawParticle(ctx, effect);
    } else if (effect.type === "ring") {
      ctx.globalAlpha = effect.life / 0.4;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 12 + (0.4 - effect.life) * 110, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (effect.type === "coin") {
      drawSpinningCoin(ctx, effect);
    } else if (effect.type === "text") {
      ctx.fillStyle = isNight() ? "#fff" : "#14161f";
      ctx.font = "bold 18px sans-serif";
      ctx.textAlign = "center";
      const iconSpace = effect.icon ? 28 : 0;
      const textX = effect.x - iconSpace / 2;
      ctx.fillText(effect.text, textX, effect.y);
      if (effect.icon) {
        const right = textX + ctx.measureText(effect.text).width / 2;
        drawSprite(ctx, effect.icon, { x: right + 4, y: effect.y - 17, w: 24, h: 20 });
      }
    } else {
      ctx.drawImage(effect.sprite.image, effect.x - 4, effect.y - 3, effect.w + 8, 10);
    }
  });
}

const FIREBALL_SPEED = 380;
const FIREBALL_BOUNCE = 300;
const FIREBALL_LIFE = 1.1; // kira-kira setengah layar
const FIRE_COOLDOWN = 0.3;
const MAX_FIREBALLS = 2;

let fireballs;
let fireCooldown = 0;

function updateFireballs(dt) {
  fireCooldown = Math.max(0, fireCooldown - dt);
  if (input.fire && player.fire && fireCooldown === 0 && fireballs.length < MAX_FIREBALLS) {
    fireballs.push({
      x: player.x + player.w / 2 - 6, y: player.y + 10, w: 12, h: 12,
      vx: player.facing * FIREBALL_SPEED, vy: 0, life: FIREBALL_LIFE,
    });
    fireCooldown = FIRE_COOLDOWN;
    playSound("fire");
  }

  fireballs.forEach((ball) => {
    ball.life -= dt;
    const hit = moveBox(ball, dt);
    addPuff(ball.x + 6, ball.y + 6, Math.random() < 0.5 ? "#ff8c1a" : "#ffd23f");
    if (hit.floor) ball.vy = -FIREBALL_BOUNCE;

    const enemy = enemies.find((e) => e.alive && overlaps(ball, e));
    if (enemy) {
      enemy.alive = false;
      addBurst(enemy, "#ff8c1a");
      playSound("stomp");
    }
    const blocked = bossAlive() && overlaps(ball, boss); // besi tidak mempan api
    if (enemy || blocked || hit.wall) {
      ball.life = 0;
      addBurst(ball, "#ff8c1a", 5);
    }
  });
  fireballs = fireballs.filter((ball) => ball.life > 0);
}

function drawFireballs(ctx) {
  fireballs.forEach((ball) => {
    const x = ball.x + 6;
    const y = ball.y + 6;
    drawGlow(ctx, x, y, 20, "255, 130, 30");
    oval(ctx, x, y, 7, 7, ballColor(ctx, x, y, 7, "#fffbe0", "#ffc61a", "#f0401a"));
  });
}

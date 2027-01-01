// Mode Nekat: peta tanpa akhir yang disusun acak dari potongan-potongan kecil.
const ENDLESS = "endless"; // nilai variabel stage saat mode ini dimainkan
const CHECKPOINT_EVERY = 125; // meter, satu tile = satu meter. Tiap checkpoint kedua langsung disusul arena bos.
const HARDER_EVERY = 150;
const COINS_PER_LIFE = 50;
const MEATBALL_COINS = 10; // hadiah mengalahkan bakso
const COMBO_BOUNCE = 560; // pantulan injakan kalau tombol lompat ditahan, supaya sampai ke musuh berikutnya

// Baris terakhir = tanah (atau air), baris atasnya boleh sedikit, sisanya langit.
// Aturan potongan: mulai dan berakhir dengan minimal 3 tile tanah kosong supaya semua urutan bisa disambung.
// Simbolnya sama dengan peta stage, ditambah X = kadang ada roti, saus, atau mustard. H juga cuma kadang muncul,
// dan E bisa berubah jadi D. J = cabai loncat, T = tomat terbang, e = telur gantung.
// Jangan taruh T rendah tepat di atas lubang: lompatan selalu setinggi penuh, jadi pasti nabrak.
// Musuh tidak muncul lagi setelah mati, jadi tidak boleh jadi satu-satunya pijakan. tier = mulai muncul setelah berapa kali HARDER_EVERY.
const CHUNKS = [
  { tier: 0, rows: [
    "......o.o.......",
    "................",
    "...o......E.....",
    "################",
  ] },
  { tier: 0, rows: [
    ".......o..........",
    "..................",
    "...o.........E....",
    "######...#########",
  ] },
  { tier: 0, rows: [
    "......???.......",
    "................",
    "................",
    "...o.....E...o..",
    "################",
  ] },
  { tier: 0, rows: [
    "..........oX.....",
    "..........##.....",
    ".....o...........",
    ".....##..........",
    "................o",
    "..............E..",
    "#################",
  ] },
  { tier: 0, rows: [
    "......#....o....#.....",
    "..o...#....E....#..o..",
    "######################",
  ] },
  { tier: 1, rows: [
    ".....o.......o......",
    "....................",
    "....^^......^^^...o.",
    "####################",
  ] },
  { tier: 1, rows: [
    "......o......o........",
    "......................",
    ".........o.........o..",
    "####....###....#######",
  ] },
  { tier: 1, rows: [
    "...........oX..........",
    "...........##..........",
    "......o..........o.....",
    "......##........##.....",
    ".......................",
    "####...............####",
  ] },
  { tier: 1, rows: [
    ".........?.?.........",
    ".....................",
    ".....................",
    "....E.......E......o.",
    "#####################",
  ] },
  { tier: 2, rows: [
    "......#..........#......",
    "..o...#..^^..^^..#...o..",
    "########################",
  ] },
  { tier: 2, rows: [
    ".....o....o....o........",
    "........................",
    "....................E...",
    "####...##...##...#######",
  ] },
  { tier: 2, rows: [
    ".............H............",
    "..........o....o..........",
    ".............E............",
    "..........#######.........",
    ".....oo............oo.....",
    ".....##............##.....",
    "..........................",
    "###....................###",
  ] },
  { tier: 3, rows: [
    "......o....o....o......",
    ".......................",
    "......#....#....#......",
    ".......................",
    "####...............####",
  ] },
  { tier: 3, rows: [
    ".....o.............o......",
    "..........................",
    "..........^^..E..^^...o...",
    "####....##################",
  ] },
  { tier: 3, rows: [
    "...............o..........",
    "...............##.........",
    "..........o...............",
    "..........##........oX....",
    "....................##....",
    ".....##...................",
    "..........................",
    "####...................###",
  ] },
  { tier: 1, rows: [
    "......o.......o.....",
    "....................",
    ".......J......E.....",
    "####################",
  ] },
  { tier: 1, rows: [
    "......o...o...o.....",
    "....................",
    "......T...T...T.....",
    "....................",
    "..o...............o.",
    "####################",
  ] },
  { tier: 1, rows: [
    "......e......e.......",
    ".....................",
    ".....................",
    ".....................",
    ".....................",
    "...o.....o......o....",
    "#####################",
  ] },
  { tier: 1, rows: [
    ".......o..o..o........",
    "......................",
    ".......E..E..E.....o..",
    "######################",
  ] },
  { tier: 2, rows: [
    "......#..........#......",
    "..o...#..J...J...#...o..",
    "########################",
  ] },
  { tier: 2, rows: [
    ".....................H....",
    "................T..oo.....",
    "..........................",
    "............T.............",
    "..........................",
    "........T.................",
    "..o.....................o.",
    "##########################",
  ] },
  { tier: 2, rows: [
    ".........e......e.......",
    "........................",
    "........................",
    "........................",
    "......o......o..........",
    "......^^.....^^......o..",
    "########################",
  ] },
  { tier: 2, rows: [
    "........T.....T.........",
    "........................",
    "........................",
    "........o.......o.......",
    "####...###...###...#####",
  ] },
  { tier: 3, rows: [
    ".............e............",
    "..........................",
    "..........................",
    "......T............T......",
    "..........................",
    ".........J......E......o..",
    "##########################",
  ] },
  { tier: 3, rows: [
    "........e......e..........",
    "..........................",
    "..........................",
    ".....o......o......o......",
    "..........................",
    "..........................",
    "####...####...####...#####",
  ] },
];
const CHECKPOINT_CHUNK = { rows: [
  "..#...........#..",
  "..#.....C..X..#..",
  "#################",
] };
// Harus pas satu layar, karena layarnya terkunci di sini sampai bosnya kalah
const ARENAS = {
  meatball: { rows: ["..................b......", "#########################"] },
  fork: { rows: ["..................B......", "#########################"] },
};
// Tembok di ujungnya menahan musuh supaya tidak jalan ke tempat pemain muncul
const START_CHUNK = { rows: ["..P.....o.o.o.#.", "################"] };

const DAY = { song: ENDLESS_SONG };
const DUSK = { night: true, sky: ["#3a1f5c", "#e8804f"], song: STAGE_SONGS[2] };
const NIGHT = { night: true, song: STAGE_SONGS[3] };
const RED = { night: true, sky: STAGES[4].sky, song: STAGE_SONGS[4] };
const THEMES = [RED, DUSK, NIGHT, DAY]; // checkpoint ke-4, 8, dst. = merah, pas sebelum garpu

let farthest; // posisi x terjauh di permainan ini
let runCoins;
let oldRecord; // rekor sebelum permainan ini mulai
let checkpointsPlaced;
let checkpointReached; // nomor checkpoint terakhir yang disentuh, menentukan tema
let recentChunks;
let combo; // injakan beruntun tanpa menyentuh tanah

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function distance() {
  return Math.floor(farthest / TILE) - 2; // pemain mulai di kolom 2
}

function startEndless() {
  farthest = 2 * TILE;
  runCoins = 0;
  oldRecord = progress.bestDistance;
  checkpointsPlaced = 0;
  checkpointReached = 0;
  recentChunks = [];
  combo = 0;
  loadLevel(buildRows(START_CHUNK, 0));
  player.x = spawnPoint.x;
  resetHappenings();
}

// Mengubah potongan jadi 15 baris peta penuh dan mengundi isinya
function buildRows({ rows }, tier) {
  const width = rows[0].length;
  const sky = Array(14 - rows.length).fill(".".repeat(width));
  const filled = rows.map((row) => row.replace(/[EXH]/g, (symbol) => {
    if (symbol === "E") return Math.random() < tier * 0.15 ? "D" : "E";
    if (symbol === "H") return Math.random() < 0.4 ? "H" : ".";
    return Math.random() < 0.35 ? pickRandom("MSA") : ".";
  }).replace(/\?/g, () => (Math.random() < 0.15 ? "!" : "?")));
  return [...sky, ...filled, filled.at(-1)];
}

function currentTier() {
  return Math.min(3, Math.floor(level[0].length / HARDER_EVERY));
}

function addNextPart() {
  // Mulai sedikit lebih awal, supaya arenanya jatuh di sekitar kelipatan 250 meter
  if (level[0].length >= (checkpointsPlaced + 1) * CHECKPOINT_EVERY - 20) {
    checkpointsPlaced++;
    addChunk(CHECKPOINT_CHUNK);
    if (checkpointsPlaced % 2 === 1) return;
    addChunk(checkpointsPlaced % 4 === 0 ? ARENAS.fork : ARENAS.meatball);
    loadBoss();
    return;
  }
  const tier = currentTier();
  const chunk = pickRandom(CHUNKS.filter((c) => c.tier <= tier && c.tier >= tier - 2 && !recentChunks.includes(c)));
  recentChunks = [...recentChunks, chunk].slice(-3);
  addChunk(chunk);
}

function addChunk(chunk) {
  const fromCol = level[0].length;
  const rows = buildRows(chunk, currentTier());
  level = level.map((line, row) => line + rows[row]);
  levelWidth = level[0].length * TILE;
  addItems(fromCol);
  addBlocks(fromCol);
  addEnemies(fromCol);
  enemySpeed = Math.min(110, 60 + fromCol / 12);
}

// Sambung peta sebelum ujungnya kelihatan, dan buang isi yang sudah tidak bisa didatangi lagi.
// Selama ada bos petanya berhenti di arena, jadi ujung peta yang mengunci layarnya.
function updateEndless() {
  farthest = Math.max(farthest, player.x);
  if (player.onGround) combo = 0;
  if (bossAlive() || levelWidth > cameraX + VIEW_WIDTH * 2) return;
  while (!bossAlive() && levelWidth <= cameraX + VIEW_WIDTH * 3) addNextPart();
  const reachable = (thing) => thing.x > spawnPoint.x - VIEW_WIDTH;
  coins = coins.filter(reachable);
  hearts = hearts.filter(reachable);
  fires = fires.filter(reachable);
  powerUps = powerUps.filter(reachable);
  checkpoints = checkpoints.filter(reachable);
  blocks = blocks.filter(reachable);
  enemies = enemies.filter((enemy) => enemy.alive && reachable(enemy));
}

// 0 untuk bakso dan garpu pertama, naik satu tiap 500 meter
function bossRage() {
  return Math.ceil(checkpointsPlaced / 4) - 1;
}

function rewardBossWin() {
  const above = { ...boss, y: boss.y - 32 };
  if (boss.isMeatball) {
    addText(above, `+${MEATBALL_COINS}`, SPRITES.coin);
    for (let i = 0; i < MEATBALL_COINS; i++) countRunCoin(boss);
  } else {
    gainLife(above);
    addConfetti(cameraX, screenWidth);
  }
}

function changeTheme(checkpoint) {
  checkpointReached = Math.round(checkpoint.x / TILE / CHECKPOINT_EVERY);
}

function endlessTheme() {
  return checkpointReached === 0 ? DAY : THEMES[checkpointReached % THEMES.length];
}

function endlessSong() {
  const fighting = bossAlive() && boss.state !== "waiting";
  return fighting ? RED.song : endlessTheme().song;
}

// Injakan kedua dan seterusnya dapat koin sebanyak kombonya, suaranya makin tinggi
function comboStomp(enemy) {
  combo++;
  if (input.jump) player.vy = -COMBO_BOUNCE;
  playSound("stomp", 1 + (combo - 1) * 0.25);
  if (combo === 1) return;
  addRing(enemy);
  addText(enemy, `x${combo}  +${combo}`, SPRITES.coin);
  for (let i = 0; i < combo; i++) countRunCoin({ ...enemy, y: enemy.y - 28 });
}

function countRunCoin(coin) {
  runCoins++;
  earnCoin();
  if (runCoins % COINS_PER_LIFE === 0) gainLife(coin);
}

function saveDistance() {
  if (stage !== ENDLESS || distance() <= progress.bestDistance) return;
  progress.bestDistance = distance();
  saveProgress();
}

window.addEventListener("pagehide", saveDistance);

'use strict';

// Tombol, sentuhan, papan pesan, dan putaran game.

const $ = (id) => document.getElementById(id);
const KEYS = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};
const STICK_SIZE = 45; // jarak geser jari untuk lari penuh, dalam pixel layar
const HURRY_TIME = 15; // sisa detik waktu mulai mepet

const held = new Set();
let stick = null; // { id, startX, startY, x, y }
let playing = false;
let paused = false;
let levelIndex = 0; // di Mode Nekat cuma menentukan lagunya
let night = 0; // malam ke berapa di Mode Nekat, 0 = kos biasa
let lives = 0;
let chased = false, usedCupboard = false; // untuk tantangan bonus
let lastTime = 0;

// Joystick di layar sentuh: diam redup di kiri bawah, menyala dan pindah ke jari waktu dipakai
const touchMode = matchMedia('(pointer: coarse)').matches;

function drawStick() {
  $('stick').hidden = !touchMode || !playing;
  $('stick').classList.toggle('aktif', stick !== null);
  $('stick').style.cssText = stick ? `left: ${stick.startX}px; top: ${stick.startY}px` : '';
  $('stick').firstChild.style.transform = stick ? `translate(${stick.x - stick.startX}px, ${stick.y - stick.startY}px)` : '';
}

// ---------- Simpanan: rekor dan pilihan suara ----------

const SAVE_KEY = 'kabur-dari-kos';
let saved = { records: {}, bestNights: 0, muted: false };
try {
  saved = { ...saved, ...JSON.parse(localStorage.getItem(SAVE_KEY)) };
} catch { /* penyimpanan diblokir browser: mulai dari kosong */ }

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
  } catch { /* tetap berlaku sampai halaman ditutup */ }
}

function setMuted(value) {
  muted = saved.muted = value;
  save();
  $('mute').classList.toggle('mati', muted);
  $('mute').title = muted ? 'Nyalakan suara (M)' : 'Matikan suara (M)';
  $('mute').setAttribute('aria-label', $('mute').title);
}

function readInput() {
  if (stick) {
    const x = stick.x - stick.startX, y = stick.y - stick.startY;
    const size = Math.min(1, Math.hypot(x, y) / STICK_SIZE);
    if (size < 0.25) return [0, 0];
    // Dibulatkan ke 8 arah seperti keyboard, supaya jalan lurus dan gampang masuk pintu
    const angle = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * (Math.PI / 4);
    return [Math.round(Math.cos(angle) * 100) / 100 * size, Math.round(Math.sin(angle) * 100) / 100 * size];
  }
  let x = 0, y = 0;
  for (const code of held) { x += KEYS[code][0]; y += KEYS[code][1]; }
  return [Math.sign(x), Math.sign(y)];
}

const secondsText = (seconds) => `${seconds.toFixed(1).replace('.', ',')} detik`;
const clockText = (seconds) => `${Math.floor(Math.ceil(seconds) / 60)}:${String(Math.ceil(seconds) % 60).padStart(2, '0')}`;

// ---------- Papan pesan ----------

function showSign(title, text, buttons) {
  playing = paused = false;
  $('sign-title').textContent = title;
  $('sign-text').textContent = text;
  $('sign-buttons').replaceChildren(...buttons.map(([label, action, note]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if (note) {
      const small = document.createElement('small');
      small.textContent = note;
      button.append(small);
    }
    button.addEventListener('click', () => { unlockAudio(); playSound('klik'); action(); });
    return button;
  }));
  $('sign').hidden = false;
  $('sign-buttons').firstChild.focus({ preventScroll: true });
}

function showMenu() {
  night = 0;
  loadLevel(LEVELS[0]);
  drawInfo();
  showSign('Kabur dari Kos',
    'Harga kos naik lagi, jadi malam ini kamu pindah diam-diam. Ambil semua barangmu, lalu lari ke gerbang sebelum ojeknya pergi.\n\n'
    + `${touchMode ? 'Gerak pakai joystick di kiri bawah, atau geser jari di mana saja.' : 'Gerak pakai panah atau WASD.'} Jangan kena cahaya senter. Lemari bisa buat sembunyi, asal tidak ada yang lihat kamu masuk.`,
    [...LEVELS.map((item, i) => [item.name, () => play(i), saved.records[item.name] ? `Rekor ${secondsText(saved.records[item.name])}` : 'Belum ada rekor']),
      ['Mode Nekat', startNekat, saved.bestNights ? `Rekor ${saved.bestNights} kos` : 'Denah acak terus']]);
}

function play(index) {
  night = 0;
  levelIndex = index;
  start(LEVELS[index]);
}

function start(next) {
  unlockAudio();
  loadLevel(next);
  chased = usedCupboard = false;
  held.clear();
  stick = null;
  $('sign').hidden = true;
  document.activeElement.blur();
  playing = true;
  paused = false;
}

// ---------- Jeda ----------

const restart = () => play(levelIndex);

function pause() {
  const keys = touchMode ? '' : `\n\nEsc lanjut, ${night ? '' : 'R ulang, '}Q ke menu.`;
  showSign('Jeda', (night ? `Malam ${night}: ${level.name}. Kalau ke menu, Mode Nekat mulai lagi dari malam 1.` : level.name) + keys,
    [['Lanjut', resume], ...(night ? [] : [['Ulang', restart]]), ['Ke menu', showMenu]]);
  paused = true;
}

function resume() {
  paused = false;
  held.clear();
  stick = null;
  $('sign').hidden = true;
  document.activeElement.blur();
  playing = true;
}

function drawPauseButton() {
  const title = paused ? 'Lanjut (Esc)' : 'Jeda (Esc)';
  $('pause').hidden = !playing && !paused;
  if ($('pause').title === title) return;
  $('pause').classList.toggle('jeda', paused);
  $('pause').title = title;
  $('pause').setAttribute('aria-label', title);
}

// ---------- Mode Nekat ----------

const BONUS_TEXT = {
  'senyap': () => 'jangan sampai dikejar',
  'tanpa lemari': () => 'jangan masuk lemari',
  'cepat': (made) => `sisakan minimal ${made.spare} detik`,
};
const GOAL_TEXT = {
  semua: (made) => `Ambil semua ${made.items.length} barang.`,
  bebas: (made) => `Ambil ${made.need} dari ${made.items.length} barang, bebas yang mana.`,
  urut: (made) => `Ambil berurutan: ${made.order.join(', ')}.`,
};
const hearts = () => '♥'.repeat(lives);

const nightText = (made, number) => `Malam ${number}: ${made.name}\n${GOAL_TEXT[made.goal](made)}\n`
  + `Penjaga ${made.guards.length} orang, waktu ${made.seconds} detik.`
  + (made.bonus ? `\nBonus 1 nyawa: ${BONUS_TEXT[made.bonus](made)}.` : '');

function playNight(made, number) {
  night = number;
  levelIndex = made.song;
  start(made);
}

function startNekat() {
  lives = START_LIVES;
  const first = makeNight(1);
  showSign('Mode Nekat', `Tiap malam kosnya beda dan makin susah. Nyawamu ${START_LIVES}.\n\n${nightText(first, 1)}`,
    [['Mulai', () => playNight(first, 1)], ['Pilih kos', showMenu]]);
}

const bonusDone = () => ({ 'senyap': !chased, 'tanpa lemari': !usedCupboard, 'cepat': timeLeft >= level.spare })[level.bonus];

function showNightResult() {
  const menu = ['Pilih kos', showMenu];
  if (result === 'menang') {
    if (night > saved.bestNights) { saved.bestNights = night; save(); }
    let bonus = '';
    if (level.bonus) {
      bonus = bonusDone() ? (lives < MAX_LIVES ? 'Bonus dapat, nyawa tambah 1! ' : 'Bonus dapat, tapi nyawamu sudah penuh. ') : 'Bonusnya belum dapat. ';
      if (bonusDone()) lives = Math.min(MAX_LIVES, lives + 1);
    }
    const number = night + 1;
    const next = makeNight(number, level.goal);
    showSign(`Lolos dari ${level.name}!`, `${bonus}Nyawa ${hearts()}\n\n${nightText(next, number)}`, [['Lanjut', () => playNight(next, number)], menu]);
    return;
  }
  lives--;
  const title = result === 'ketahuan' ? `Ketahuan ${caughtBy.name}!` : 'Ojeknya keburu pergi';
  if (lives) {
    showSign(title, `Nyawa ${hearts()}\n\n${nightText(level, night)}`, [['Coba lagi', () => playNight(level, night)], menu]);
    return;
  }
  const escaped = night - 1;
  showSign(title, `Nyawamu habis. Kamu lolos dari ${escaped} kos.\n${escaped && escaped === saved.bestNights ? 'Itu rekor terbaikmu!' : `Rekormu ${saved.bestNights} kos.`}`,
    [['Main lagi', startNekat], menu]);
}

// Simpan waktu kalau lebih cepat, lalu kembalikan kalimatnya.
function recordText() {
  const used = Math.round((level.seconds - timeLeft) * 10) / 10;
  const best = saved.records[level.name];
  if (best && used >= best) return `Waktumu ${secondsText(used)}. Rekormu masih ${secondsText(best)}.`;
  saved.records[level.name] = used;
  save();
  return `Waktumu ${secondsText(used)}. ${best ? `Rekor baru! Sebelumnya ${secondsText(best)}.` : 'Ini rekor pertamamu di sini.'}`;
}

function showResult() {
  playSound(result);
  if (night) { showNightResult(); return; }
  const taken = countTaken();
  const retry = ['Coba lagi', () => play(levelIndex)];
  const menu = ['Pilih kos', showMenu];
  if (result === 'menang') {
    const next = LEVELS[levelIndex + 1];
    showSign(next ? 'Lolos!' : 'Lolos dari kos terakhir!',
      `Semua barang kebawa dan ojeknya masih nunggu.\n${recordText()}`,
      next ? [[`Lanjut ke ${next.name}`, () => play(levelIndex + 1)], menu] : [menu, ['Main lagi', retry[1]]]);
  } else if (result === 'ketahuan') {
    showSign(`Ketahuan ${caughtBy.name}!`, `Barang yang sempat diambil: ${taken} dari ${items.length}.`, [retry, menu]);
  } else {
    showSign('Ojeknya keburu pergi', `Waktunya habis. Barang yang sempat diambil: ${taken} dari ${items.length}.`, [retry, menu]);
  }
}

function drawInfo() {
  const left = items.filter((item) => !item.taken).map((item) => item.name);
  const set = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
  document.body.classList.toggle('nekat', night > 0);
  set('level-name', night ? `Malam ${night} ${hearts()}` : level.name);
  const todo = level.goal === 'bebas' ? `Ambil ${level.need - countTaken()} barang lagi, bebas yang mana` : `${level.order ? 'Urut' : 'Cari'}: ${left.join(', ')}`;
  set('todo', allTaken() ? 'Lengkap! Lari ke gerbang.' : todo);
  set('time', `Ojek nunggu ${clockText(timeLeft)}`);
  $('time').className = timeLeft <= HURRY_TIME ? 'mepet' : '';
}

// ---------- Masukan ----------

for (const type of ['click', 'touchend', 'keydown']) window.addEventListener(type, unlockAudio);

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.code === 'KeyM' && !e.repeat) setMuted(!muted);
  if (paused && !e.repeat) {
    if (e.code === 'Escape') resume();
    else if (e.code === 'KeyR' && !night) restart();
    else if (e.code === 'KeyQ') showMenu();
    return;
  }
  if (!playing) return;
  if (KEYS[e.code]) { held.add(e.code); e.preventDefault(); }
  else if (e.code === 'KeyR' && !e.repeat && !night) restart();
  else if (e.code === 'Escape' && !e.repeat) pause();
});
document.addEventListener('keyup', (e) => held.delete(e.code));
window.addEventListener('blur', () => { held.clear(); stick = null; });

canvas.addEventListener('pointerdown', (e) => {
  if (!playing || stick) return;
  canvas.setPointerCapture(e.pointerId);
  stick = { id: e.pointerId, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointermove', (e) => {
  if (stick?.id !== e.pointerId) return;
  stick.x = e.clientX;
  stick.y = e.clientY;
  // Jari lewat dari tepi: pangkalnya ikut, supaya balik arah langsung terasa
  const x = stick.x - stick.startX, y = stick.y - stick.startY;
  const extra = 1 - STICK_SIZE / Math.max(STICK_SIZE, Math.hypot(x, y));
  stick.startX += x * extra;
  stick.startY += y * extra;
});
for (const type of ['pointerup', 'pointercancel']) {
  canvas.addEventListener(type, (e) => { if (stick?.id === e.pointerId) stick = null; });
}

$('pause').addEventListener('click', () => (paused ? resume() : pause()));

$('mute').addEventListener('click', () => {
  setMuted(!muted);
  if (playing) $('mute').blur();
});

// ---------- Putaran ----------

const countSteps = (who) => Math.floor(who.steps * 14 / Math.PI); // seirama dengan ayunan kaki di draw.js

const inCupboard = () => tileAt(player.x, player.y) === 'L';

// Satu langkah permainan, lalu bunyikan apa yang baru terjadi.
function updateWithSound(dt) {
  const taken = countTaken();
  const before = guards.map((guard) => ({ mode: guard.mode, notice: guard.notice, steps: countSteps(guard) }));
  const own = { steps: countSteps(player), inCupboard: inCupboard(), second: Math.ceil(timeLeft) };
  update(dt, ...readInput());
  if (countTaken() > taken) playSound(allTaken() ? 'complete' : 'pick');
  if (countSteps(player) > own.steps) playOwnStep();
  usedCupboard ||= inCupboard();
  if (inCupboard() !== own.inCupboard) playCupboard(inCupboard());
  if (!result && timeLeft <= HURRY_TIME && Math.ceil(timeLeft) < own.second) playSound('detik');
  guards.forEach((guard, i) => {
    const chasing = guard.mode === 'chase';
    chased ||= chasing;
    if (chasing && before[i].mode !== 'chase') playSound('alert');
    if (!chasing && guard.notice > 0 && !before[i].notice) playSound('curiga');
    if (countSteps(guard) > before[i].steps) playStep(Math.hypot(guard.x - player.x, guard.y - player.y), chasing);
  });
}

function frame(now) {
  // Dibatasi supaya game berhenti, bukan melompat, saat tab ditinggal.
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (playing) {
    updateWithSound(dt);
    drawInfo();
    if (result) showResult();
  }
  updateMusic();
  drawStick();
  drawPauseButton();
  draw(now / 1000);
  requestAnimationFrame(frame);
}

setMuted(saved.muted);
showMenu();
requestAnimationFrame(frame);

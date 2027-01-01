'use strict';

const LENGTH = 5;
const MAX_TRIES = 6;
const REVEAL_MS = 750; // sama dengan total animasi tanda di style.css
const GAME_URL = new URL('.', location.href).href; // ikut disalin di "Salin hasil"
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<']; // > = Enter, < = hapus
const MARK_TEXT = { benar: 'posisi benar', geser: 'salah posisi', kosong: 'tidak ada' };
const MARK_EMOJI = { benar: '🔵', geser: '🟠', kosong: '✖️' };

const $ = (id) => document.getElementById(id);

let mode, answer, guesses, draft, dateKey, revealTimer;

// ---------- Aturan ----------

// Huruf kembar dihitung sesuai jumlahnya di jawaban:
// posisi benar diambil dulu, sisanya baru dipakai untuk "salah posisi".
function scoreGuess(guess, target) {
  const marks = Array(LENGTH).fill('kosong');
  const left = {};
  for (let i = 0; i < LENGTH; i++) {
    if (guess[i] === target[i]) marks[i] = 'benar';
    else left[target[i]] = (left[target[i]] || 0) + 1;
  }
  for (let i = 0; i < LENGTH; i++) {
    if (marks[i] !== 'benar' && left[guess[i]] > 0) {
      marks[i] = 'geser';
      left[guess[i]]--;
    }
  }
  return marks;
}

// Tanggal lokal -> satu kata. Langkah 211 (prima) mengacak urutan abjad dan
// melewati semua kata dulu sebelum ada yang terulang.
function dailyWord(date) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  return WORDS[(day * 211) % WORDS.length];
}

function keyFor(date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

const isWon = () => guesses.includes(answer);
const isOver = () => isWon() || guesses.length === MAX_TRIES;

// ---------- Simpanan (hanya kata harian) ----------

function saveDaily() {
  try {
    localStorage.setItem('tebak-kata-harian', JSON.stringify({ dateKey, answer, guesses }));
  } catch { /* penyimpanan diblokir browser: game tetap jalan */ }
}

function loadDaily() {
  try {
    const saved = JSON.parse(localStorage.getItem('tebak-kata-harian'));
    if (saved.dateKey === dateKey && saved.answer === answer) return saved.guesses;
  } catch { /* belum ada simpanan */ }
  return [];
}

// ---------- Mulai ----------

function start(newMode) {
  clearTimeout(revealTimer);
  revealTimer = null;
  mode = newMode;
  draft = '';
  if (mode === 'harian') {
    const now = new Date();
    dateKey = keyFor(now);
    answer = dailyWord(now);
    guesses = loadDaily();
    $('tanggal').textContent = now.getDate();
    $('keterangan').textContent = now.toLocaleDateString('id-ID', { weekday: 'long' })
      + ', ' + now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  } else {
    const previous = answer;
    do answer = WORDS[Math.floor(Math.random() * WORDS.length)]; while (answer === previous);
    guesses = [];
    $('tanggal').textContent = '?';
    $('keterangan').textContent = 'Kata acak, main sepuasnya';
  }
  $('tombol-harian').setAttribute('aria-pressed', mode === 'harian');
  $('tombol-bebas').setAttribute('aria-pressed', mode === 'bebas');
  $('pesan').textContent = '';
  drawBoard();
  drawControls();
  $('papan').focus({ preventScroll: true });
}

// ---------- Masukan ----------

function press(key) {
  if (revealTimer || isOver()) return;
  $('pesan').textContent = '';
  if (key === '<') draft = draft.slice(0, -1);
  else if (key === '>') return submit();
  else if (draft.length < LENGTH) draft += key;
  drawBoard();
}

function submit() {
  if (draft.length < LENGTH) return say(`Kurang ${LENGTH - draft.length} huruf lagi.`);
  if (guesses.includes(draft)) return say('Kata itu sudah kamu coba.');
  guesses.push(draft);
  draft = '';
  if (mode === 'harian') saveDaily();
  drawBoard(guesses.length - 1);
  revealTimer = setTimeout(() => {
    revealTimer = null;
    drawControls();
  }, REVEAL_MS);
}

function say(text) {
  $('pesan').textContent = text;
}

// ---------- Gambar ----------

function drawBoard(revealRow = -1) {
  const rows = [];
  for (let r = 0; r < MAX_TRIES; r++) {
    const word = guesses[r] || (r === guesses.length ? draft : '');
    const marks = guesses[r] ? scoreGuess(word, answer) : [];
    const row = document.createElement('div');
    row.className = 'baris' + (r === revealRow ? ' baru' : '');
    for (let i = 0; i < LENGTH; i++) {
      const cell = document.createElement('div');
      cell.className = 'kotak ' + (marks[i] || '');
      cell.style.setProperty('--i', i);
      const letter = document.createElement('span');
      letter.textContent = word[i] || '';
      cell.append(letter);
      if (marks[i]) {
        cell.setAttribute('role', 'img');
        cell.setAttribute('aria-label', `${word[i].toUpperCase()}, ${MARK_TEXT[marks[i]]}`);
      }
      row.append(cell);
    }
    rows.push(row);
  }
  $('papan').replaceChildren(...rows);
}

// Keyboard selama main, kartu hasil setelah selesai.
function drawControls() {
  const best = {};
  const rank = { kosong: 1, geser: 2, benar: 3 };
  for (const guess of guesses) {
    scoreGuess(guess, answer).forEach((mark, i) => {
      if (rank[mark] > (rank[best[guess[i]]] || 0)) best[guess[i]] = mark;
    });
  }
  for (const button of $('keyboard').querySelectorAll('button')) {
    const key = button.dataset.key;
    if (key === '<' || key === '>') continue;
    button.className = best[key] || '';
    button.setAttribute('aria-label', key.toUpperCase() + (best[key] ? `, ${MARK_TEXT[best[key]]}` : ''));
  }

  $('keyboard').hidden = isOver();
  $('hasil').hidden = !isOver();
  if (!isOver()) return;
  $('salin').textContent = 'Salin hasil';
  $('hasil-isi').textContent = mode === 'harian'
    ? 'Kata baru datang besok. Sambil nunggu, lanjut pakai kata acak.'
    : 'Kata acak berikutnya sudah siap.';
  say(isWon() ? `Ketemu di percobaan ke-${guesses.length}!` : `Habis. Jawabannya ${answer.toUpperCase()}.`);
}

// ---------- Salin hasil ----------

// Ringkasan tanpa huruf, jadi jawabannya tidak bocor.
function resultText() {
  const [year, month, day] = dateKey.split('-');
  const label = mode === 'harian'
    ? new Date(year, month - 1, day).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'main bebas';
  const rows = guesses.map((guess) => scoreGuess(guess, answer).map((mark) => MARK_EMOJI[mark]).join(''));
  return `Tebak Kata Harian, ${label}: ${isWon() ? guesses.length : 'X'}/${MAX_TRIES}\n${rows.join('\n')}\n\nMain juga: ${GAME_URL}`;
}

async function copyResult() {
  const text = resultText();
  try {
    await navigator.clipboard.writeText(text);
    $('salin').textContent = 'Hasil tersalin';
  } catch {
    // Papan klip ditolak: tampilkan teksnya terpilih, lalu coba cara salin lama.
    const before = $('hasil-isi').textContent;
    $('hasil-isi').textContent = text;
    getSelection().selectAllChildren($('hasil-isi'));
    if (document.execCommand('copy')) {
      $('hasil-isi').textContent = before;
      $('salin').textContent = 'Hasil tersalin';
    } else {
      $('salin').textContent = 'Salin manual di atas';
    }
  }
}

function buildKeyboard() {
  for (const keys of KEY_ROWS) {
    const row = document.createElement('div');
    for (const key of keys) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.key = key;
      button.textContent = key === '>' ? 'Enter' : key === '<' ? 'Hapus' : key;
      if (key === '>' || key === '<') button.className = 'lebar';
      button.addEventListener('click', () => press(key));
      row.append(button);
    }
    $('keyboard').append(row);
  }
  // Klik mouse tidak memindahkan fokus, supaya Enter fisik tetap mengirim tebakan.
  $('keyboard').addEventListener('mousedown', (e) => e.preventDefault());
}

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === 'Enter') {
    if (!['BUTTON', 'A'].includes(e.target.tagName) && !e.repeat) press('>');
  } else if (e.key === 'Backspace') press('<');
  else if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase());
});

$('tombol-harian').addEventListener('click', () => start('harian'));
$('tombol-bebas').addEventListener('click', () => start('bebas'));
$('salin').addEventListener('click', copyResult);
$('main-lagi').addEventListener('click', () => start('bebas'));

// Tab yang dibiarkan terbuka sampai besok ikut ganti kata saat dibuka lagi.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && mode === 'harian' && dateKey !== keyFor(new Date())) start('harian');
});

buildKeyboard();
start('harian');

'use strict';

// Musik latar, dibuat langsung oleh browser tanpa file audio. Lagunya santai, supaya tidak mengganggu waktu mikir.
// Satu baris melodi = satu birama: nama nada, "-" = nada diteruskan, "." = diam. chords = satu akor per birama.
// bass dan iringan = ketukan ke berapa bunyinya di tiap birama.
const SONGS = [
  { // Pagi santai
    stepTime: 0.2, bass: [0, 4], iringan: [2, 6],
    chords: 'C G Am F C G F G Am Em F C F G C C',
    melody: [
      'E5 - G5 . . E5 . .', 'D5 - . B4 . D5 . .', 'C5 - E5 . . A5 . .', 'A5 - . F5 . C5 . .',
      'E5 - G5 . . C6 . .', 'B5 - . G5 . D5 . .', 'F5 . A5 . G5 . F5 .', 'D5 - - . . . . .',
      'E5 . A5 . C6 - . .', 'B5 . G5 . E5 - . .', 'A5 . F5 . C5 . F5 .', 'E5 - . . G5 . . .',
      'A5 - . C6 . A5 . .', 'B5 - . G5 . F5 . .', 'E5 - . G5 . E5 . .', 'C5 - - - . . . .',
    ],
  },
  { // Ayunan enam ketukan, seperti kotak musik
    stepTime: 0.2, bass: [0, 3], iringan: [1, 2, 4, 5],
    chords: 'G Em C D G Em Am D C D Bm Em C D G G',
    melody: [
      'B4 . D5 G5 - .', 'E5 . G5 B5 - .', 'C6 . B5 G5 . E5', 'F#5 - . D5 . .',
      'B4 . D5 G5 - .', 'B5 . A5 G5 . E5', 'C5 . E5 A5 . G5', 'F#5 - - . . .',
      'E5 . G5 C6 - .', 'D6 . C6 A5 - .', 'B5 . F#5 D5 . F#5', 'G5 - . E5 . .',
      'E5 . G5 C6 . B5', 'A5 . F#5 D5 . F#5', 'G5 - - . D5 .', 'G4 - - . . .',
    ],
  },
  { // Nongkrong di warung kopi, nadanya jatuh di sela ketukan
    stepTime: 0.17, bass: [0, 3, 4, 7], iringan: [2, 5],
    chords: 'F Dm Gm C F Dm Bb C Bb C Am Dm Gm C F F',
    melody: [
      'A5 . . F5 . . C5 .', 'D5 . . F5 . A5 . .', 'Bb5 . . G5 . . D5 .', 'E5 - . G5 . . . .',
      'A5 . . F5 . . C6 .', 'A5 . . F5 . D5 . .', 'F5 . . Bb5 . . D6 .', 'C6 - - . . . . .',
      'D6 . D6 . . Bb5 . .', 'C6 . C6 . . G5 . .', 'C6 . . A5 . . E5 .', 'F5 - . D5 . . . .',
      'G5 . . Bb5 . . D6 .', 'C6 . . Bb5 . G5 . .', 'A5 - . . F5 . . .', 'F5 - - . . . . .',
    ],
  },
  { // Penasaran, seperti detektif mengendap-endap
    stepTime: 0.18, bass: [0, 4], iringan: [2, 6],
    chords: 'Am Dm E Am Am Dm E Am F C Dm Am F Dm E Am',
    melody: [
      'A4 . C5 . E5 . . .', 'D5 . F5 . A5 . . .', 'G#5 . E5 . B4 . D5 .', 'C5 - . A4 . . . .',
      'A5 . E5 . C5 . E5 .', 'F5 . D5 . A5 . . .', 'G#5 . B5 . E5 . G#5 .', 'A5 - - . . . . .',
      'C6 . A5 . F5 - . .', 'G5 . E5 . C5 - . .', 'F5 . A5 . D6 . A5 .', 'C6 - . A5 . . . .',
      'A5 . C6 . F5 . . .', 'D5 . F5 . A5 . F5 .', 'E5 . G#5 . B5 . G#5 .', 'A5 - - . . . . .',
    ],
  },
  { // Sore di teras, paling pelan
    stepTime: 0.23, bass: [0, 4], iringan: [2, 3, 6],
    chords: 'D Bm G A D F#m G A Bm G D A G A D D',
    melody: [
      'F#5 - - . A5 . . .', 'D5 - - . F#5 . . .', 'B4 . D5 . G5 - . .', 'E5 - - . . . . .',
      'F#5 - - . A5 . D6 .', 'C#6 - - . A5 . . .', 'B5 . A5 . G5 . D5 .', 'E5 - - . C#5 . . .',
      'D5 . F#5 . B5 - . .', 'B5 . G5 . D5 - . .', 'A5 . F#5 . D5 - . .', 'C#5 . E5 . A5 - . .',
      'B5 - . G5 . D5 . .', 'C#6 - . A5 . E5 . .', 'D6 - . A5 . F#5 . .', 'D5 - - - . . . .',
    ],
  },
];
const REPEATS = 2; // tiap lagu diputar dua kali, lalu ganti
const AHEAD = 0.3; // nada dijadwalkan segini detik di depan supaya tidak tersendat
const MUSIC_KEY = 'tebak-kata-harian-musik';

let audio;
let wanted = true; // pilihan pemain
try { wanted = localStorage.getItem(MUSIC_KEY) !== 'mati'; } catch { /* penyimpanan diblokir: nyala */ }
let songIndex = Math.floor(Math.random() * SONGS.length); // mulai dari lagu acak, lalu berurutan
let step = 0;
let nextTime = 0;

// ---------- Nada ----------

// Nomor nada dari C: "F#" jadi 6, "Bb" jadi 10
const semitoneOf = (name) => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0);
const frequencyOf = (semitone, octave) => 440 * 2 ** ((semitone - 9) / 12 + octave - 4);

function tone(wave, frequency, length, volume) {
  const note = audio.createOscillator();
  const gain = audio.createGain();
  note.type = wave;
  note.frequency.value = frequency;
  gain.gain.setValueAtTime(0, nextTime);
  gain.gain.linearRampToValueAtTime(volume, nextTime + 0.015); // masuk halus, tanpa bunyi "tek"
  gain.gain.linearRampToValueAtTime(0, nextTime + length);
  note.connect(gain).connect(audio.destination);
  note.start(nextTime);
  note.stop(nextTime + length);
}

function playStep({ stepTime, bass, iringan, chords, melody }) {
  const barLength = melody[0].split(' ').length;
  const bar = Math.floor(step / barLength) % melody.length;
  const beat = step % barLength;
  const notes = melody[bar].split(' ');
  if (!'.-'.includes(notes[beat])) {
    let length = 1;
    while (notes[beat + length] === '-') length++;
    tone('triangle', frequencyOf(semitoneOf(notes[beat]), Number(notes[beat].at(-1))), stepTime * (length + 0.6), 0.06);
  }
  const chord = chords.split(' ')[bar];
  const root = semitoneOf(chord);
  if (bass.includes(beat)) tone('triangle', frequencyOf(beat ? root - 5 : root, 3), stepTime * 1.8, 0.05);
  if (iringan.includes(beat)) for (const up of [0, chord.endsWith('m') ? 3 : 4, 7]) tone('sine', frequencyOf(root + up, 4), stepTime * 1.2, 0.018);
}

function schedule() {
  if (audio?.state !== 'running') return;
  nextTime = Math.max(nextTime, audio.currentTime);
  while (nextTime < audio.currentTime + AHEAD) {
    const song = SONGS[songIndex];
    playStep(song);
    nextTime += song.stepTime;
    step++;
    if (step === song.melody.length * song.melody[0].split(' ').length * REPEATS) {
      step = 0;
      songIndex = (songIndex + 1) % SONGS.length;
    }
  }
}

// ---------- Nyala dan mati ----------

const isPlaying = () => wanted && audio?.state === 'running';

// Diam waktu dimatikan atau tabnya ditinggal. Kalau browser belum mengizinkan, menunggu sentuhan pertama.
function applyMusic() {
  if (wanted && !document.hidden) {
    if (!audio) {
      audio = new AudioContext();
      audio.addEventListener('statechange', showMusic);
    }
    audio.resume();
  } else audio?.suspend();
  showMusic();
}

function showMusic() {
  $('musik').classList.toggle('mati', !isPlaying());
  $('musik').title = isPlaying() ? 'Matikan musik' : 'Nyalakan musik';
  $('musik').setAttribute('aria-label', $('musik').title);
}

$('musik').addEventListener('click', () => {
  wanted = !isPlaying();
  try { localStorage.setItem(MUSIC_KEY, wanted ? 'nyala' : 'mati'); } catch { /* berlaku sampai halaman ditutup */ }
  applyMusic();
});
// Klik mouse tidak memindahkan fokus, supaya Enter fisik tetap mengirim tebakan.
$('musik').addEventListener('mousedown', (e) => e.preventDefault());

// Sentuhan atau ketikan pertama ikut menyalakan musik, kecuali di tombolnya sendiri (sudah diurus di atas).
for (const type of ['pointerup', 'keydown']) {
  document.addEventListener(type, (e) => { if (wanted && !isPlaying() && !$('musik').contains(e.target)) applyMusic(); });
}
document.addEventListener('visibilitychange', applyMusic);
setInterval(schedule, 100);
applyMusic();

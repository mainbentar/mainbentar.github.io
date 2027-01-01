'use strict';

// Musik latar. Satu baris melodi = satu birama: nama nada, "-" = nada diteruskan, "." = diam.
// chords berisi satu akor per birama. Bas dan iringan dibuat otomatis dari situ.
// Volumenya sengaja pelan, supaya langkah penjaga tetap terdengar.

// Papan pesan: malam yang sepi, ada yang tidak beres
const MENU_SONG = {
  dark: true,
  stepTime: 0.27, // detik per ketukan
  wave: 'triangle',
  volume: 0.05,
  chords: 'Am Am F E Am Am Bb E',
  melody: [
    'E5 - - . . . C5 .',
    'B4 - - - . . . .',
    'A4 - - . C5 - . .',
    'G#4 - - - . . . .',
    'E5 - - . . . A5 .',
    'G#5 - - - . . . .',
    'F5 - - . D5 - . .',
    'E5 - - - . . . .',
  ],
};

// Urutannya sama dengan LEVELS. Mencekam: dengung rendah, detak jantung, melodi jarang.
const LEVEL_SONGS = [
  // Kos Melati: mengendap pelan
  {
    dark: true,
    heart: true,
    stepTime: 0.24,
    wave: 'triangle',
    volume: 0.05,
    chords: 'Am Am Bb Am Am F Dm E',
    melody: [
      'A4 - . . E5 - . .',
      'D#5 - - - . . . .',
      'D5 - . . Bb4 - . .',
      'A4 - - - . . . .',
      'A4 - . C5 E5 - . .',
      'F5 - - . . . E5 .',
      'D5 - . . F5 - . .',
      'G#4 - - - . . B4 .',
    ],
  },
  // Kos Anggrek: penjaganya dua, jadi lebih gelisah
  {
    dark: true,
    heart: true,
    stepTime: 0.215,
    wave: 'triangle',
    volume: 0.05,
    chords: 'Dm Dm Eb Dm Bb Gm Eb A',
    melody: [
      'D5 . D5 . . . F5 .',
      'E5 - - . C#5 - . .',
      'Eb5 . Eb5 . . . G5 .',
      'F5 - - . D5 - . .',
      'Bb4 . D5 . F5 - . .',
      'G5 - - . . . D5 .',
      'Eb5 - . . Bb4 - . .',
      'C#5 - - . E5 - . .',
    ],
  },
  // Kos Kamboja: paling seram
  {
    dark: true,
    heart: true,
    stepTime: 0.23,
    wave: 'triangle',
    volume: 0.05,
    chords: 'Em Em F Em C Am F B',
    melody: [
      'B5 - - - . . . .',
      'Bb5 - - . G5 - . .',
      'A5 - . . F5 - . .',
      'E5 - - - . . . .',
      'E5 . . G5 . . C5 .',
      'D#5 - - . E5 - . .',
      'F5 - . . C5 - . .',
      'D#5 - - - . . F#5 .',
    ],
  },
];

// Lolos: lega dan meriah
const WIN_SONG = {
  drums: true,
  stepTime: 0.15,
  wave: 'square',
  volume: 0.03,
  chords: 'G D Em C G D C G',
  melody: [
    'G5 . B5 . D6 - B5 .',
    'A5 . F#5 . D5 - . .',
    'E5 . G5 . B5 - G5 .',
    'C6 . B5 . G5 - . .',
    'B5 B5 . D6 . B5 G5 .',
    'A5 A5 . D6 . A5 F#5 .',
    'E5 . G5 . C6 - E6 .',
    'D6 - B5 . G5 - . .',
  ],
};

// Kalah: pelan dan turun terus
const LOSE_SONG = {
  stepTime: 0.25,
  wave: 'triangle',
  volume: 0.06,
  chords: 'Dm Am Bb A Gm Dm A Dm',
  melody: [
    'A5 - F5 - D5 - . .',
    'E5 - C5 - A4 - . .',
    'D5 - Bb4 - F5 - . .',
    'E5 - C#5 - A4 - . .',
    'Bb4 - D5 - G5 - . .',
    'F5 - E5 - D5 - . .',
    'C#5 - E5 - A4 - . .',
    'D5 - - - . . . .',
  ],
};

// Dikejar atau dicari penjaga: cepat dan tegang
const CHASE_SONG = {
  drums: true,
  stepTime: 0.12,
  wave: 'square',
  volume: 0.03,
  chords: 'Am Am F E Am Dm E E',
  melody: [
    'A4 A4 C5 A4 E5 . D#5 .',
    'E5 . C5 . A4 . C5 .',
    'F5 F5 A5 F5 C5 . F5 .',
    'E5 . G#5 . B5 . . .',
    'A5 A5 E5 A5 C6 . A5 .',
    'D5 . F5 . A5 . F5 .',
    'G#5 . E5 . B4 . D5 .',
    'E5 G#5 B5 . E5 . . .',
  ],
};

const MUSIC_VOLUME = 1.5; // pengali untuk semua lagu
const MUSIC_AHEAD = 0.2; // nada dijadwalkan segini detik di depan supaya tidak tersendat
const JINGLE_TIME = 2.4; // jeda setelah menang atau kalah, biar bunyinya selesai dulu
const HURRY_SPEED = 1.25;

let musicGain;
let currentSong;
let musicStep = 0;
let nextStepTime = 0;

// Nomor nada dari C: "F#" jadi 6, "Bb" jadi 10
function semitoneOf(name) {
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[name[0]];
  if (name[1] === '#') return base + 1;
  return name[1] === 'b' ? base - 1 : base;
}

const frequencyOf = (semitone, octave) => 440 * 2 ** ((semitone - 9) / 12 + octave - 4);

// Dengung panjang yang muncul dan hilang pelan-pelan
function playDrone(frequency, length) {
  const note = audio.createOscillator();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  note.type = 'sawtooth';
  note.frequency.value = frequency;
  filter.frequency.value = 420;
  gain.gain.setValueAtTime(0, nextStepTime);
  gain.gain.linearRampToValueAtTime(0.022, nextStepTime + length * 0.4);
  gain.gain.linearRampToValueAtTime(0, nextStepTime + length * 1.2);
  note.connect(filter).connect(gain).connect(musicGain);
  note.start(nextStepTime);
  note.stop(nextStepTime + length * 1.2);
}

function playSongStep({ melody, chords, stepTime, wave, volume, drums, dark, heart }) {
  const tone = (type, from, length, loud, to = from) => playNote(type, from, to, nextStepTime, length, loud, musicGain);
  const bar = Math.floor(musicStep / 8) % melody.length;
  const beat = musicStep % 8;
  const notes = melody[bar].split(' ');

  const note = notes[beat];
  if (note !== '.' && note !== '-') {
    let length = 1.6;
    while (notes[beat + Math.ceil(length)] === '-') length++;
    tone(wave, frequencyOf(semitoneOf(note), Number(note.at(-1))), stepTime * length, volume);
  }

  const chord = chords.split(' ')[bar];
  const root = semitoneOf(chord);
  const third = chord.endsWith('m') ? 3 : 4;
  if (dark) {
    if (beat === 0) for (const step of [-12, 0, third, 7]) playDrone(frequencyOf(root + step, 3), stepTime * 8);
    // Detak jantung: dug-dug. Jauh lebih rendah dari langkah penjaga supaya tidak tertukar.
    if (heart && beat % 4 < 2) tone('sine', 95, 0.16, beat % 4 ? 0.09 : 0.14, 42);
    return;
  }

  // Bas di ketukan 1 dan 5, akor pendek di ketukan 3 dan 7
  if (beat % 4 === 0) tone('triangle', frequencyOf(beat ? root - 5 : root, 3), stepTime * 2, 0.07);
  if (beat % 4 === 2) for (const step of [0, third, 7]) tone('triangle', frequencyOf(root + step, 4), stepTime, 0.018);
  if (drums && beat % 2 === 0) tone('sine', 170, 0.1, 0.1, 50);
}

function chooseSong() {
  if (muted) return undefined;
  if (!playing && result) return result === 'menang' ? WIN_SONG : LOSE_SONG;
  if (!playing) return MENU_SONG;
  if (guards.some((guard) => guard.mode === 'chase' || guard.mode === 'search')) return CHASE_SONG;
  return LEVEL_SONGS[levelIndex];
}

// Dipanggil tiap frame. Ganti lagu selalu mulai dari awal lagunya.
function updateMusic() {
  if (!audio || audio.state !== 'running') return;
  if (paused) return; // setelah jeda, lagunya lanjut dari tempat berhenti
  const song = chooseSong();
  if (song !== currentSong) {
    // Jalur baru, supaya nada lagu lama yang sudah dijadwalkan tidak ikut bunyi
    if (musicGain) musicGain.disconnect();
    musicGain = audio.createGain();
    musicGain.gain.value = MUSIC_VOLUME;
    musicGain.connect(audio.destination);
    nextStepTime = 0;
    if (result && currentSong) {
      nextStepTime = audio.currentTime + JINGLE_TIME;
      // Lewat jalur musik, supaya ikut berhenti kalau pemain langsung lanjut
      if (result === 'menang') playMotor(audio.currentTime + 0.5, musicGain);
    }
    currentSong = song;
    musicStep = 0;
  }
  if (!song) return;
  const speed = playing && timeLeft <= HURRY_TIME ? HURRY_SPEED : 1;
  nextStepTime = Math.max(nextStepTime, audio.currentTime);
  while (nextStepTime < audio.currentTime + MUSIC_AHEAD) {
    playSongStep(song);
    nextStepTime += song.stepTime / speed;
    musicStep++;
  }
}

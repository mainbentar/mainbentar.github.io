// Musik latar. Satu baris melodi = satu birama: nama nada, "-" = nada diteruskan, "." = diam.
// chords berisi satu akor per birama. Bas, iringan, dan drum dibuat otomatis dari situ.
const MENU_SONG = {
  stepTime: 0.17, // detik per ketukan
  wave: "triangle",
  volume: 0.07,
  chords: "F Dm Bb C F Dm C F Bb Bb F F Gm C F C",
  melody: [
    "C5 . F5 . A5 - F5 .",
    "D5 . F5 . A5 - . .",
    "Bb4 . D5 . F5 . D5 .",
    "C5 . E5 . G5 - . .",
    "C5 . F5 . A5 - F5 .",
    "D5 . F5 A5 . F5 D5 .",
    "E5 . G5 . Bb5 . G5 .",
    "F5 - . C5 F5 - . .",
    "D5 . F5 . Bb5 - F5 .",
    "D5 . F5 . Bb5 - . .",
    "C5 . F5 . A5 - F5 .",
    "C5 . F5 . A5 - . .",
    "D5 . G5 . Bb5 A5 G5 .",
    "E5 . G5 . C6 - . .",
    "A5 G5 F5 . C5 . F5 .",
    "G5 . E5 . C5 - . .",
  ],
};

// Urutannya sama dengan STAGES
const STAGE_SONGS = [
  // Stage 1: riang dan santai
  {
    stepTime: 0.155,
    wave: "square",
    volume: 0.03,
    chords: "C C F G C Am G C F F C C Dm G C G",
    melody: [
      "G5 . E5 G5 . E5 C6 .",
      "G5 . E5 . C5 D5 E5 .",
      "F5 . A5 C6 . A5 F5 .",
      "D5 . G5 . B5 - . .",
      "G5 . E5 G5 . E5 C6 .",
      "A5 . C6 . A5 G5 E5 .",
      "D5 E5 D5 . G5 . B4 .",
      "C5 . E5 . C5 - . .",
      "A5 A5 . A5 C6 . A5 .",
      "F5 . A5 . C6 - . .",
      "G5 G5 . G5 C6 . G5 .",
      "E5 . G5 . C6 - . .",
      "F5 . F5 E5 D5 . A5 .",
      "G5 . G5 F5 D5 . B5 .",
      "C6 . G5 . E5 . G5 .",
      "G5 A5 B5 . G5 . . .",
    ],
  },
  // Stage 2: lebih lincah, nadanya banyak jatuh di sela ketukan
  {
    stepTime: 0.145,
    wave: "square",
    volume: 0.03,
    chords: "G Em C D G Em D G C D G Em C D G D",
    melody: [
      "D5 . G5 . . B5 . G5",
      "E5 . G5 . . B5 - .",
      "C6 . B5 . . G5 . E5",
      "A5 . F#5 . D5 - . .",
      "D5 . G5 . . B5 . G5",
      "E5 G5 B5 . G5 E5 . .",
      "F#5 . A5 . . D6 . A5",
      "G5 . . B5 G5 - . .",
      "E5 G5 C6 . G5 C6 . .",
      "F#5 A5 D6 . A5 D6 . .",
      "B5 . D6 B5 . G5 B5 .",
      "G5 . B5 G5 . E5 G5 .",
      "C6 . C6 B5 . G5 E5 .",
      "D6 . D6 C6 . A5 F#5 .",
      "G5 . B5 . D6 . B5 .",
      "A5 . F#5 . D5 - . .",
    ],
  },
  // Stage 3: ayunan 6 ketukan ala lagu pelaut, soalnya banyak laut
  {
    stepTime: 0.14,
    wave: "square",
    volume: 0.03,
    chords: "D D G A D Bm A D G D A D G D A A",
    melody: [
      "D5 . F#5 A5 . F#5",
      "A5 . B5 A5 . F#5",
      "G5 . B5 D6 . B5",
      "A5 . G5 E5 - .",
      "D5 . F#5 A5 . F#5",
      "B5 . D6 B5 . F#5",
      "A5 . G5 E5 . C#5",
      "D5 - . D5 - .",
      "B5 . B5 D6 . B5",
      "A5 . F#5 D5 - .",
      "C#5 . E5 A5 . E5",
      "F#5 . A5 D6 - .",
      "B5 . D6 B5 . G5",
      "A5 . D6 A5 . F#5",
      "E5 . F#5 G5 . A5",
      "A5 . C#6 A5 - .",
    ],
  },
  // Stage 4: malam hari, misterius tapi tetap joget
  {
    stepTime: 0.14,
    wave: "square",
    volume: 0.03,
    chords: "Am Am Dm E Am Am E Am F G C Am F G E E",
    melody: [
      "A4 . C5 E5 . A5 . E5",
      "C6 . B5 A5 . E5 . .",
      "D5 . F5 A5 . D6 . A5",
      "B5 . G#5 . E5 - . .",
      "A4 . C5 E5 . A5 . E5",
      "C6 . B5 A5 . C6 . .",
      "B5 A5 G#5 . E5 . G#5 .",
      "A5 . E5 . A5 - . .",
      "A5 . C6 . F5 . A5 C6",
      "B5 . D6 . G5 - . .",
      "C6 . G5 . E5 . G5 C6",
      "A5 . C6 . E5 - . .",
      "F5 . A5 . C6 . A5 .",
      "G5 . B5 . D6 . B5 .",
      "E5 G#5 B5 . G#5 B5 D6 .",
      "B5 . G#5 . E5 - . .",
    ],
  },
  // Stage 5: lawan bos, paling cepat dan tegang
  {
    stepTime: 0.125,
    wave: "sawtooth",
    volume: 0.028,
    chords: "Em Em C D Em Em Am B Em G D Am C D B B",
    melody: [
      "E5 E5 . E5 G5 . E5 .",
      "B5 . A5 G5 E5 - . .",
      "G5 G5 . G5 C6 . G5 .",
      "A5 . F#5 . D5 - . .",
      "E5 E5 . E5 G5 . B5 .",
      "E6 . D6 B5 G5 - . .",
      "C6 . B5 A5 E5 . A5 .",
      "B5 . D#5 . F#5 - B5 .",
      "G5 . B5 . E6 . B5 .",
      "D6 . B5 . G5 . B5 .",
      "A5 . D6 . F#5 . A5 .",
      "C6 . A5 . E5 - . .",
      "E5 G5 C6 . G5 C6 . .",
      "F#5 A5 D6 . A5 D6 . .",
      "D#5 F#5 B5 . F#5 B5 . .",
      "B5 . F#5 . D#5 - . .",
    ],
  },
];
// Mode Nekat: lari terus, tidak ada garis finish
const ENDLESS_SONG = {
  stepTime: 0.13,
  wave: "square",
  volume: 0.03,
  chords: "D C G D D C G A Bm G D A G A D D",
  melody: [
    "D5 . F#5 A5 . F#5 D5 .",
    "E5 . G5 C6 . G5 E5 .",
    "D5 G5 . B5 - G5 . .",
    "A5 . F#5 . D5 - . .",
    "D5 . F#5 A5 . F#5 A5 .",
    "C6 . G5 C6 . E6 . .",
    "D6 . B5 . G5 B5 . .",
    "A5 - C#6 - E6 - . .",
    "D6 . B5 F#5 . B5 D6 .",
    "B5 . G5 D5 . G5 B5 .",
    "A5 . F#5 A5 D6 - . .",
    "C#6 . A5 . E5 - . .",
    "G5 B5 D6 . B5 G5 . .",
    "A5 C#6 E6 . C#6 A5 . .",
    "D6 . A5 . F#5 . A5 .",
    "D6 - - . D5 - . .",
  ],
};

// Lagu menang dan kalah diulang terus sampai pemain lanjut, mengulang, atau ke menu.
// Menang stage biasa
const WIN_SONG = {
  stepTime: 0.12,
  wave: "square",
  volume: 0.035,
  chords: "C F G C F G C C",
  melody: [
    "C5 E5 G5 C6 - G5 C6 -",
    "A5 . A5 C6 - A5 C6 -",
    "B5 . B5 D6 - B5 D6 -",
    "E6 - D6 C6 G5 - . .",
    "A5 C6 F6 . E6 . D6 .",
    "D6 . B5 . G5 A5 B5 .",
    "C6 - - - G5 . E5 .",
    "C6 - - - - - . .",
  ],
};

// Game over: pelan dan turun terus
const GAME_OVER_SONG = {
  stepTime: 0.2,
  wave: "triangle",
  volume: 0.07,
  chords: "Am F Dm E Am",
  melody: [
    "A5 - G5 - E5 - . .",
    "F5 - E5 - C5 - . .",
    "D5 - C5 - A4 - . .",
    "B4 - G#4 - E4 - . .",
    "A4 - - - - - . .",
  ],
};

// Menang lawan bos: paling meriah.
// sparkle = tambahan nada tinggi beruntun dan simbal di tiap ketukan.
const BOSS_WIN_SONG = {
  sparkle: true,
  stepTime: 0.115,
  wave: "square",
  volume: 0.034,
  chords: "D D G A D Bm G A G A F#m Bm G A D D",
  melody: [
    "D5 F#5 A5 D6 - A5 D6 -",
    "F#6 . E6 D6 A5 - . .",
    "B5 . B5 D6 G6 - D6 .",
    "C#6 . E6 . A6 - . .",
    "D6 F#6 A6 . F#6 . D6 .",
    "B5 . D6 F#6 . D6 B5 .",
    "G5 B5 D6 . G6 . D6 .",
    "E6 . C#6 . A5 - . .",
    "B5 B5 . B5 D6 . G6 .",
    "C#6 C#6 . C#6 E6 . A6 .",
    "A6 . F#6 . C#6 . F#6 .",
    "F#6 . D6 . B5 - . .",
    "G5 B5 D6 G6 - D6 G6 -",
    "A5 C#6 E6 A6 - E6 A6 -",
    "D6 . F#6 . A6 . F#6 .",
    "D6 - - - - - . .",
  ],
};

const MUSIC_AHEAD = 0.2; // nada dijadwalkan segini detik di depan supaya tidak tersendat

let musicGain;
let hatNoise;
let currentSong;
let musicStep = 0;
let nextStepTime = 0;

// Nomor nada dari C: "F#" jadi 6, "Bb" jadi 10
function semitoneOf(name) {
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[name[0]];
  if (name[1] === "#") return base + 1;
  return name[1] === "b" ? base - 1 : base;
}

function semitoneFrequency(semitone, octave) {
  return 440 * 2 ** ((semitone - 9) / 12 + octave - 4);
}

function playNote(source, volume, length) {
  const gain = audio.createGain();
  gain.gain.value = 0; // bawaannya 1, bisa bunyi "tek" sebelum volume di bawah berlaku
  gain.gain.setValueAtTime(volume, nextStepTime);
  gain.gain.linearRampToValueAtTime(0, nextStepTime + length);
  source.connect(gain).connect(musicGain);
  source.start(nextStepTime);
  source.stop(nextStepTime + length);
}

function playTone(wave, frequency, volume, length, endFrequency = frequency) {
  const oscillator = audio.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, nextStepTime);
  oscillator.frequency.linearRampToValueAtTime(endFrequency, nextStepTime + length);
  playNote(oscillator, volume, length);
}

function playHat() {
  const source = audio.createBufferSource();
  source.buffer = hatNoise;
  playNote(source, 0.03, 0.04);
}

function playSongStep({ melody, chords, stepTime, wave, volume, sparkle }) {
  const barLength = melody[0].split(" ").length;
  const bar = Math.floor(musicStep / barLength) % melody.length;
  const beat = musicStep % barLength;
  const notes = melody[bar].split(" ");

  const note = notes[beat];
  if (note !== "." && note !== "-") {
    let length = 1;
    while (notes[beat + length] === "-") length++;
    playTone(wave, semitoneFrequency(semitoneOf(note), Number(note.at(-1))), volume, stepTime * length * 0.95);
  }

  // "Um" = bas dan drum di awal tiap setengah birama, "pa" = akor dan simbal dua ketukan setelahnya
  const chord = chords.split(" ")[bar];
  const root = semitoneOf(chord);
  const third = chord.endsWith("m") ? 3 : 4;
  const half = barLength / 2;
  if (beat % half === 0) {
    playTone("triangle", semitoneFrequency(beat === 0 ? root : root - 5, 3), 0.07, stepTime * 1.5);
    playTone("sine", 150, 0.09, 0.09, 45);
  }
  if (beat % half === 2) {
    [0, third, 7].forEach((step) => playTone("triangle", semitoneFrequency(root + step, 4), 0.022, stepTime * 0.8));
    playHat();
  }
  if (sparkle) {
    playTone("square", semitoneFrequency(root + [0, third, 7, 12][beat % 4], 5), 0.012, stepTime * 0.7);
    if (beat % half !== 2) playHat();
  }
}

function setUpMusic() {
  hatNoise = audio.createBuffer(1, audio.sampleRate * 0.05, audio.sampleRate);
  const samples = hatNoise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
}

function chooseSong() {
  if (musicMuted) return undefined;
  if (screen === "menu") return MENU_SONG;
  if (player.deadTime > 0) return undefined; // diam sebentar saat mati
  if (won) return boss ? BOSS_WIN_SONG : WIN_SONG;
  if (lives === 0) return GAME_OVER_SONG;
  return stage === ENDLESS ? endlessSong() : STAGE_SONGS[stage];
}

// Dipanggil tiap frame. Ganti lagu selalu mulai dari awal lagunya.
function updateMusic() {
  if (!audio || audio.state !== "running") return;
  if (paused) return; // setelah jeda, lagunya lanjut dari tempat berhenti
  if (!hatNoise) setUpMusic();
  const song = chooseSong();
  if (song !== currentSong) {
    currentSong = song;
    musicStep = 0;
    nextStepTime = 0;
    // Jalur baru, supaya nada lagu lama yang sudah dijadwalkan tidak ikut bunyi
    if (musicGain) musicGain.disconnect();
    musicGain = audio.createGain();
    musicGain.connect(audio.destination);
  }
  if (!song) return;
  nextStepTime = Math.max(nextStepTime, audio.currentTime);
  while (nextStepTime < audio.currentTime + MUSIC_AHEAD) {
    playSongStep(song);
    nextStepTime += song.stepTime;
    musicStep++;
  }
}

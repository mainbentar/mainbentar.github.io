'use strict';

// Suara dibuat langsung oleh browser, tanpa file audio.

const VOLUME = 0.14;
const HEAR_DISTANCE = 300; // langkah penjaga mulai terdengar dari jarak ini

// Tiap nada: [frekuensi awal, frekuensi akhir, durasi detik]
const SOUNDS = {
  pick: { wave: 'triangle', notes: [[660, 660, 0.07], [990, 990, 0.14]] },
  complete: { wave: 'triangle', notes: [[523, 523, 0.09], [659, 659, 0.09], [784, 784, 0.09], [1047, 1047, 0.22]] },
  alert: { wave: 'sawtooth', notes: [[440, 880, 0.1], [440, 980, 0.2]] },
  ketahuan: { wave: 'sawtooth', notes: [[520, 300, 0.14], [390, 220, 0.16], [260, 70, 0.4]] },
  menang: { wave: 'triangle', notes: [[523, 523, 0.1], [784, 784, 0.1], [659, 659, 0.1], [1047, 1047, 0.35]] },
  telat: { wave: 'sawtooth', notes: [[70, 125, 0.45], [95, 150, 0.45], [150, 60, 0.7]] }, // motor ojek menjauh
  klik: { wave: 'triangle', notes: [[520, 700, 0.06]] },
  curiga: { wave: 'triangle', notes: [[330, 330, 0.08], [440, 590, 0.16]] }, // "hm?"
  detik: { wave: 'triangle', notes: [[1200, 1000, 0.04]] },
};

let audio;
let muted = false;

// Browser baru mengizinkan suara setelah pemain menekan tombol.
function unlockAudio() {
  if (!audio) audio = new AudioContext();
  if (audio.state !== 'running') audio.resume();
}

function playNote(wave, from, to, start, length, volume, output = audio.destination) {
  const note = audio.createOscillator();
  const gain = audio.createGain();
  note.type = wave;
  note.frequency.setValueAtTime(from, start);
  note.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  note.connect(gain).connect(output);
  note.start(start);
  note.stop(start + length);
}

function playSound(name) {
  if (muted || !audio) return;
  let start = audio.currentTime;
  for (const [from, to, length] of SOUNDS[name].notes) {
    playNote(SOUNDS[name].wave, from, to, start, length, VOLUME);
    start += length;
  }
}

// Desis acak yang disaring, bahan untuk bunyi kayu dan mesin
function playNoise(frequency, start, length, volume, output = audio.destination) {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(gain).connect(output);
  source.start(start);
}

// Derit engsel: deretan bunyi gesek pendek yang nadanya bergeser
function playCreak(from, to, start) {
  for (let i = 0; i < 9; i++) {
    const pitch = from + (to - from) * i / 8;
    playNote('sawtooth', pitch, pitch * 1.15, start + i * 0.026, 0.03, 0.12);
  }
}

// Masuk: derit, lalu pintu menutup "duk". Keluar: kait "klek", lalu derit membuka.
function playCupboard(entering) {
  if (muted || !audio) return;
  const now = audio.currentTime;
  if (entering) {
    playCreak(620, 380, now);
    playNoise(320, now + 0.25, 0.14, 0.6);
    playNote('triangle', 190, 70, now + 0.25, 0.16, 0.35);
  } else {
    playNoise(1800, now, 0.05, 0.8);
    playCreak(380, 680, now + 0.05);
    playNoise(500, now + 0.3, 0.1, 0.6);
  }
}

// Motor ojek: digas dua kali, lalu jalan, naik gigi, dan menjauh
function playMotor(start, output) {
  const engine = audio.createOscillator();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  engine.type = 'sawtooth';
  // [detik, putaran mesin]. Turun mendadak = pindah gigi
  const turns = [[0, 50], [0.15, 120], [0.35, 60], [0.5, 135], [0.75, 65], [1.3, 165], [1.35, 105], [2, 190], [2.05, 130], [3.2, 200]];
  engine.frequency.setValueAtTime(50, start);
  for (const [time, turn] of turns) engine.frequency.linearRampToValueAtTime(turn, start + time);
  filter.frequency.setValueAtTime(1400, start);
  filter.frequency.linearRampToValueAtTime(350, start + 3.2); // makin jauh makin redam
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.13, start + 0.06);
  gain.gain.setValueAtTime(0.13, start + 1.3);
  gain.gain.linearRampToValueAtTime(0, start + 3.2);
  engine.connect(filter).connect(gain).connect(output);
  engine.start(start);
  engine.stop(start + 3.2);
  playNoise(700, start, 2, 0.06, output);
}

// Langkah pemain: pelan dan pendek, supaya tidak tertukar dengan langkah penjaga.
function playOwnStep() {
  if (muted || !audio) return;
  playNote('sine', 620, 300, audio.currentTime, 0.04, 0.05);
}

// Makin dekat makin keras. Nadanya tidak terlalu rendah supaya kedengaran di speaker HP.
function playStep(distance, chasing) {
  if (muted || !audio || distance >= HEAR_DISTANCE) return;
  const near = (1 - distance / HEAR_DISTANCE) ** 2;
  playNote('triangle', chasing ? 480 : 360, 110, audio.currentTime, 0.09, near * (chasing ? 0.6 : 0.4));
}

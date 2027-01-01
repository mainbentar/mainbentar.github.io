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
};

let audio;
let muted = false;

// Browser baru mengizinkan suara setelah pemain menekan tombol.
function unlockAudio() {
  if (!audio) audio = new AudioContext();
  if (audio.state !== 'running') audio.resume();
}

function playNote(wave, from, to, start, length, volume) {
  const note = audio.createOscillator();
  const gain = audio.createGain();
  note.type = wave;
  note.frequency.setValueAtTime(from, start);
  note.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  note.connect(gain).connect(audio.destination);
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

// Makin dekat makin keras. Nadanya tidak terlalu rendah supaya kedengaran di speaker HP.
function playStep(distance, chasing) {
  if (muted || !audio || distance >= HEAR_DISTANCE) return;
  const near = (1 - distance / HEAR_DISTANCE) ** 2;
  playNote('triangle', chasing ? 480 : 360, 110, audio.currentTime, 0.09, near * (chasing ? 0.6 : 0.4));
}

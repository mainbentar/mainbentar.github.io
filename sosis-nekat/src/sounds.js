const VOLUME = 0.12;

// Tiap nada: [frekuensi awal, frekuensi akhir, durasi detik]
const SOUNDS = {
  jump: { wave: "square", notes: [[260, 520, 0.12]] },
  coin: { wave: "square", notes: [[988, 988, 0.06], [1319, 1319, 0.16]] },
  stomp: { wave: "square", notes: [[320, 90, 0.12]] },
  powerUp: { wave: "square", notes: [[392, 392, 0.07], [523, 523, 0.07], [659, 659, 0.07], [784, 784, 0.14]] },
  sprout: { wave: "square", notes: [[200, 400, 0.1], [300, 600, 0.12]] },
  fire: { wave: "square", notes: [[900, 300, 0.09]] },
  mustard: { wave: "square", notes: [[523, 1046, 0.1], [659, 1319, 0.1], [784, 1568, 0.2]] },
  hurt: { wave: "sawtooth", notes: [[440, 220, 0.1], [330, 150, 0.14]] },
  die: { wave: "triangle", notes: [[500, 400, 0.12], [400, 280, 0.14], [280, 80, 0.35]] },
  bossLand: { wave: "triangle", notes: [[130, 40, 0.2]] },
  bossHit: { wave: "square", notes: [[700, 200, 0.1], [300, 750, 0.16]] },
  crack: { wave: "triangle", notes: [[600, 120, 0.08]] },
  warning: { wave: "square", notes: [[440, 440, 0.12], [587, 587, 0.12], [440, 440, 0.12], [587, 587, 0.18]] },
  life: { wave: "square", notes: [[659, 659, 0.08], [784, 784, 0.08], [1319, 1319, 0.08], [1047, 1047, 0.18]] },
  checkpoint: { wave: "triangle", notes: [[523, 523, 0.1], [784, 784, 0.2]] },
};

let audio;
let soundMuted = false; // efek suara
let musicMuted = false;

// Pilihan musik dan efek suara diingat walaupun halaman ditutup
const AUDIO_SAVE_KEY = "sosis-nekat-audio";
try {
  const saved = JSON.parse(localStorage.getItem(AUDIO_SAVE_KEY));
  soundMuted = saved?.soundMuted === true;
  musicMuted = saved?.musicMuted === true;
} catch {
  // penyimpanan diblokir browser atau datanya rusak: dua-duanya nyala
}

function saveAudioChoice() {
  try {
    localStorage.setItem(AUDIO_SAVE_KEY, JSON.stringify({ soundMuted, musicMuted }));
  } catch {
    // tidak bisa menyimpan: pilihan tetap berlaku sampai halaman ditutup
  }
}

function toggleMusic() {
  musicMuted = !musicMuted;
  saveAudioChoice();
}

function toggleSound() {
  soundMuted = !soundMuted;
  saveAudioChoice();
}

// Browser baru mengizinkan suara setelah pemain menekan tombol
function unlockAudio() {
  if (!audio) audio = new AudioContext();
  if (audio.state !== "running") audio.resume();
}

window.addEventListener("touchend", unlockAudio);
window.addEventListener("click", unlockAudio);
window.addEventListener("keydown", (event) => {
  unlockAudio();
  if (event.repeat) return;
  if (event.code === "KeyM") toggleMusic();
  if (event.code === "KeyN") toggleSound();
});

// pitch = pengali tinggi nada
function playSound(name, pitch = 1) {
  if (!audio || soundMuted) return;
  const { wave, notes } = SOUNDS[name];
  let start = audio.currentTime;
  notes.forEach(([from, to, duration]) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(from * pitch, start);
    oscillator.frequency.linearRampToValueAtTime(to * pitch, start + duration);
    gain.gain.setValueAtTime(VOLUME, start);
    gain.gain.linearRampToValueAtTime(0, start + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
    start += duration;
  });
}

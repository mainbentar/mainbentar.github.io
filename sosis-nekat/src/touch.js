// Tombol di layar: menu, jeda, musik, dan efek suara selalu ada, tombol gerak cuma muncul di layar sentuh.
const ICONS = {
  pause: "M7 5h2v14H7zM15 5h2v14h-2z",
  play: "M8 5l11 7-11 7z",
  musicOn: "M9 18V5l11-2v13V3L9 5zM9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M20 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0M9 6l11-2",
  musicOff: "M9 18V5l11-2v13V3L9 5zM9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M20 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0M2 2l20 20",
  soundOn: "M3 9h4l5-5v16l-5-5H3zM16 9a4 4 0 0 1 0 6a4 4 0 0 0 0-6M19 6a8 8 0 0 1 0 12a8 8 0 0 0 0-12",
  soundOff: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6M22 9l-6 6",
};
const HOLD_ACTIONS = ["left", "right", "jump", "fire"];
const touchControls = document.getElementById("touch-controls");
const topBar = document.getElementById("top-bar");
const homeLink = document.getElementById("home-link");
const pauseButton = document.getElementById("pause-button");
const menuButton = document.getElementById("menu-button");
const fireButton = document.getElementById("touch-fire");
const musicButton = document.getElementById("music-button");
const soundButton = document.getElementById("sound-button");

let touchMode = false;

function enableTouchMode() {
  touchMode = true;
  document.body.classList.add("touch");
}

// Dihitung ulang dari semua jari, jadi jari boleh digeser dari kiri ke kanan tanpa diangkat
function readTouches(event) {
  const pressed = [...event.touches].map((touch) => {
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    return element?.closest("[data-action]")?.dataset.action;
  });
  HOLD_ACTIONS.forEach((action) => {
    input[action] = pressed.includes(action);
  });
}

function setIcon(button, icon, label) {
  if (button.title === label) return;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.querySelector("path").setAttribute("d", ICONS[icon]);
}

// Dipanggil tiap frame supaya tombol yang tampil cocok dengan keadaan game
function updateButtons() {
  const playing = screen === "play";
  const finished = won || isGameOver();
  touchControls.hidden = !playing || paused || finished;
  homeLink.hidden = playing || shopOpen; // di sana tempatnya dipakai info nyawa dan koin
  pauseButton.hidden = !playing || finished;
  setIcon(pauseButton, paused ? "play" : "pause", paused ? "Lanjut (Esc)" : "Jeda (Esc)");
  menuButton.hidden = !playing || (!paused && !finished); // supaya tidak kepencet di tengah permainan
  fireButton.hidden = !player.fire;
  setIcon(musicButton, musicMuted ? "musicOff" : "musicOn", musicMuted ? "Nyalakan musik (M)" : "Matikan musik (M)");
  setIcon(soundButton, soundMuted ? "soundOff" : "soundOn", soundMuted ? "Nyalakan efek suara (N)" : "Matikan efek suara (N)");
  musicButton.classList.toggle("off", musicMuted);
  soundButton.classList.toggle("off", soundMuted);
}

if (window.matchMedia("(pointer: coarse)").matches) enableTouchMode();
window.addEventListener("touchstart", enableTouchMode, { once: true });

["touchstart", "touchmove", "touchend", "touchcancel"].forEach((type) => {
  window.addEventListener(type, readTouches);
});
// Cegah zoom dan menu tekan lama di tombol
touchControls.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false });
window.addEventListener("contextmenu", (event) => {
  if (touchMode) event.preventDefault();
});

// Tombol yang diklik jangan mengambil fokus keyboard dari game
topBar.addEventListener("mousedown", (event) => event.preventDefault());
// Enter di link ini buka halaman depan, bukan mulai stage
homeLink.addEventListener("keydown", (event) => {
  if (event.code === "Enter") event.stopPropagation();
});
pauseButton.addEventListener("click", () => {
  paused = !paused;
});
menuButton.addEventListener("click", () => openMenu(stage));
musicButton.addEventListener("click", toggleMusic);
soundButton.addEventListener("click", toggleSound);

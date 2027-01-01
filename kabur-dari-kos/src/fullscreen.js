// Layar penuh. Di HP game ada di dalam bingkai hp.html, jadi yang dibesarkan halaman luarnya.
const page = (() => {
  try {
    return parent.document;
  } catch {
    return document; // dipasang di situs lain
  }
})();
const fullscreenButton = document.getElementById("fullscreen-button");

function toggleFullscreen() {
  if (page.fullscreenElement) return page.exitFullscreen();
  // HP Android bisa sekalian dikunci landscape. Perangkat lain menolak, dan itu tidak apa-apa.
  return page.documentElement.requestFullscreen()
    .then(() => page.defaultView.screen.orientation.lock("landscape"))
    .catch(() => {});
}

fullscreenButton.hidden = !page.fullscreenEnabled; // iPhone tidak mendukung
fullscreenButton.addEventListener("mousedown", (event) => event.preventDefault());
fullscreenButton.addEventListener("click", toggleFullscreen);

// Di HP langsung penuh sejak ketukan pertama, kecuali ketukan di link atau di tombolnya sendiri
function fullscreenOnTap(event) {
  if (event.target.closest("a, #fullscreen-button")) return;
  window.removeEventListener("click", fullscreenOnTap);
  if (!page.fullscreenElement) toggleFullscreen();
}
if (page !== document && page.fullscreenEnabled) window.addEventListener("click", fullscreenOnTap);

const KEY_MAP = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "jump",
  KeyF: "fire",
  KeyR: "restart",
  Enter: "next",
};

const input = { left: false, right: false, jump: false, fire: false, restart: false, next: false };

function handleKey(event, isDown) {
  const action = KEY_MAP[event.code];
  if (!action) return;
  if (isDown && (event.ctrlKey || event.metaKey)) return; // biarkan pintasan browser, misalnya Ctrl+R
  event.preventDefault();
  input[action] = isDown;
}

window.addEventListener("keydown", (event) => handleKey(event, true));
window.addEventListener("keyup", (event) => handleKey(event, false));
window.addEventListener("blur", () => {
  input.left = input.right = input.jump = input.fire = input.restart = input.next = false;
});

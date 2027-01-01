// Tulisan petunjuk dengan gambar tombol keyboard. Nama di dalam [ ] digambar jadi tombol, misalnya "[Space] Lompat".
const KEY_HEIGHT = 24;
const KEY_WIDTHS = { Esc: 38, Space: 60, Enter: 38 }; // tombol lain persegi
// Garis simbol, titik tengah tombol = 0,0
const KEY_SYMBOLS = {
  Left: [[[6, 0], [-6, 0]], [[-1, -5], [-6, 0], [-1, 5]]],
  Right: [[[-6, 0], [6, 0]], [[1, -5], [6, 0], [1, 5]]],
  Space: [[[-16, -2], [-16, 4], [16, 4], [16, -2]]],
  Enter: [[[9, -6], [9, 1], [-8, 1]], [[-3, -4], [-8, 1], [-3, 6]]],
};

function drawKey(ctx, name, x, y) {
  const width = KEY_WIDTHS[name] ?? KEY_HEIGHT;
  ctx.fillStyle = "#14161f";
  ctx.beginPath();
  ctx.roundRect(x, y, width, KEY_HEIGHT + 3, 6);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, width - 4, KEY_HEIGHT - 4, 4);
  ctx.fill();

  const centerX = x + width / 2;
  const centerY = y + KEY_HEIGHT / 2;
  if (!KEY_SYMBOLS[name]) {
    ctx.fillStyle = "#14161f";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(name, centerX, centerY + 5);
    return;
  }
  ctx.strokeStyle = "#14161f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  KEY_SYMBOLS[name].forEach((points) => {
    points.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(centerX + px, centerY + py);
      else ctx.lineTo(centerX + px, centerY + py);
    });
  });
  ctx.stroke();
}

// y = garis bawah tulisan, seluruh baris di tengah layar
function drawHint(ctx, text, y, font, color) {
  ctx.font = font;
  const parts = text.split(/\[(\w+)\]/).map((part, i) => {
    const isKey = i % 2 === 1;
    return { part, isKey, width: isKey ? (KEY_WIDTHS[part] ?? KEY_HEIGHT) + 4 : ctx.measureText(part).width };
  });
  let x = (VIEW_WIDTH - parts.reduce((total, { width }) => total + width, 0)) / 2;
  parts.forEach(({ part, isKey, width }) => {
    if (isKey) {
      drawKey(ctx, part, x + 2, y - 18);
    } else {
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.textAlign = "left";
      ctx.fillText(part, x, y);
    }
    x += width;
  });
}

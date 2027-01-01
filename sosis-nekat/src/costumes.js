// Kostum di toko, cuma hiasan. Dilukis di dua lapis supaya tangannya tetap di depan: back di belakang badan, front di depannya.
// Gambarnya 28 titik, 4 titik lebih lebar dari sosisnya di tiap sisi, jadi jubah boleh melebar.
function paintCostumeLayer(body, paint) {
  return paintSprite(28, body.height + 4, (c) => {
    c.translate(4, 0);
    paint?.(c, body);
  });
}

// Baju yang pas di badan, kerahnya melengkung di bawah mulut
function paintClothes(c, { height, arms, mouthY, mouthDeep }, line, paintFabric) {
  const side = arms + 1.2;
  const dip = mouthY + mouthDeep * 1.25 + 0.4;
  const silhouette = new Path2D();
  silhouette.roundRect(4.75, 1, 10.5, height - 0.9, 5);
  const area = new Path2D(`M3 ${side} L4.6 ${side} Q10.6 ${2 * dip - side} 15.6 ${side} L17 ${side} L17 ${height + 2} L3 ${height + 2}Z`);
  c.save();
  c.clip(area);
  c.save();
  c.clip(silhouette);
  paintFabric(c, side, dip);
  c.restore();
  c.strokeStyle = line;
  c.lineWidth = 0.6;
  c.stroke(silhouette);
  c.restore();
  shape(c, `M5 ${side + 0.3} Q10.6 ${2 * dip - side} 15 ${side + 0.3}`, null, line, 0.5);
}

// Kotak-kotak merah putih
function paintGingham(c, left, top, width, height) {
  c.fillStyle = "#fffaf2";
  c.fillRect(left, top, width, height);
  c.fillStyle = "rgba(222, 44, 60, 0.5)";
  for (let x = left; x < left + width; x += 1.8) c.fillRect(x, top, 0.9, height);
  for (let y = top; y < top + height; y += 1.8) c.fillRect(left, y, width, 0.9);
}

function paintApron(c, body) {
  const { height } = body;
  paintClothes(c, body, "#8a1626", (fabric, side) => paintGingham(fabric, 4, side, 12, height));
  // Bagian bawahnya menjuntai di depan kaki
  const skirt = new Path2D(`M6.2 ${height - 1.6} L13.8 ${height - 1.6} L15 ${height + 1.5} Q10 ${height + 2.3} 5 ${height + 1.5}Z`);
  c.save();
  c.clip(skirt);
  paintGingham(c, 4, height - 2, 12, 5);
  c.restore();
  shape(c, (p) => p.addPath(skirt), null, "#8a1626", 0.5);
  shape(c, `M6 ${height - 1.6} L14 ${height - 1.6}`, null, "#c21f35", 1);
  oval(c, 10, height - 1.6, 0.8, 0.7, "#ffd84a", "#8a5600", 0.3);
}

function paintCape(c, { height, arms }) {
  const top = arms - 2;
  const bottom = height + 2;
  shape(c, `M5.4 ${top} Q10 ${top - 1.4} 14.6 ${top} C16 ${arms + 3} 17.4 ${bottom - 3} 18.2 ${bottom - 0.6} Q15.4 ${bottom - 1.6} 13 ${bottom} Q9.4 ${bottom - 1.5} 6 ${bottom} Q2.4 ${bottom - 1.6} -1.6 ${bottom - 0.4} C1.4 ${bottom - 4} 3.6 ${arms + 2} 5.4 ${top}Z`, blend(c, 0, top, 0, bottom, "#ff5a52", "#d61f33", "#86081d"), "#4d0410", 0.6);
  [[4.6, 1.2], [14.8, 15.8]].forEach(([from, to]) => shape(c, `M${from} ${arms + 1} Q${(from + to) / 2 + 0.6} ${bottom - 4} ${to} ${bottom - 1.8}`, null, "rgba(70, 0, 15, 0.45)", 0.6));
}

function paintHeroSuit(c, body) {
  const { height, arms } = body;
  paintClothes(c, body, "#10265e", (fabric, side) => {
    fabric.fillStyle = blend(fabric, 5, 0, 15, 2, "#6fa8ff", "#2f6fe6", "#2f6fe6", "#153a94");
    fabric.fillRect(4, side - 1, 12, height);
    fabric.fillStyle = blend(fabric, 5, 0, 15, 0, "#fff0a0", "#ffc928", "#b87800");
    fabric.fillRect(4, height - 2.4, 12, 1.2);
  });
  // Bintang di dada, cuma muat waktu badannya besar
  if (height > 12) shape(c, (p) => starPath(p, 10.2, 15.5, 1.9), blend(c, 8, 13.5, 12, 17.5, "#fff3a0", "#ffb81f"), "#8a5600", 0.35);
  [5.4, 14.6].forEach((x) => oval(c, x, arms - 0.4, 0.8, 0.8, "#ffd84a", "#8a5600", 0.35)); // kancing jubah
}

function paintBacon(c, body) {
  const { height } = body;
  paintClothes(c, body, "#5c0f10", (fabric, side) => {
    fabric.fillStyle = blend(fabric, 5, 0, 15, 2, "#ef6a55", "#c8372f", "#8c1d1c");
    fabric.fillRect(4, side - 1, 12, height);
    // Lemak bergelombang miring, dengan batas antar lembar yang gelap
    for (let y = side - 4; y < height + 6; y += 2.7) {
      const ripple = (down) => (p) => {
        for (let x = 4; x <= 16; x += 0.5) p.lineTo(x, y + down - (x - 4) * 0.28 + Math.sin(x * 1.5 + y) * 0.28);
      };
      shape(fabric, ripple(0), null, "#ffdcc0", 0.85);
      shape(fabric, ripple(0.75), null, "#f59a84", 0.35);
      shape(fabric, ripple(1.5), null, "rgba(80, 8, 8, 0.75)", 0.35);
    }
    shape(fabric, `M6.3 ${side + 1.5} L6.3 ${height - 4}`, null, "rgba(255, 255, 255, 0.35)", 0.6);
  });
  if (height > 12) return;
  // Waktu kecil perutnya hampir tidak kelihatan, jadi selembar lagi disampirkan di kepala
  const strip = "M5.4 3.5 Q7 1.5 8.6 2.5 T11.8 2.3 T14.6 3.5";
  [["#5c0f10", 2.5], ["#d8432f", 1.8], ["#ffdcc0", 0.6]].forEach(([color, width]) => shape(c, strip, null, color, width));
}

function paintBunBack(c, { height }) {
  shape(c, (p) => p.roundRect(1.5, 2.6, 17, height - 1.8, 7), blend(c, 0, 2, 0, height, "#d99a4e", "#a3602a"), "#5a2e10", 0.6);
}

// Dua belahan roti menjepit badan, selada di sela-selanya, dan mustard di tengah
function paintBunFront(c, { height }) {
  const bottom = height + 0.7;
  [1, -1].forEach((side) => {
    c.save();
    c.translate(10, 0);
    c.scale(side, 1);
    c.translate(-10, 0);
    shape(c, (p) => {
      p.moveTo(4, 3.4);
      for (let y = 3.4; y <= bottom - 0.6; y += 0.35) p.lineTo(6.7 + Math.sin(y * 3.4) * 0.45, y);
      p.lineTo(4, bottom - 0.6);
      p.closePath();
    }, blend(c, 5, 0, 7.2, 0, "#459a38", "#a8ea78"), "#235e1c", 0.35);
    shape(c, `M5.6 2.6 C2.6 2 1 4.6 1 ${height * 0.5} C1 ${height - 2} 2.4 ${bottom + 0.3} 5.6 ${bottom} C6.5 ${height - 1.6} 6.3 ${height * 0.6} 6.2 ${height * 0.5} C6.1 5.4 6.5 3.8 5.6 2.6Z`, blend(c, 1, 0, 6.4, 0, "#c47a34", "#f3b863", "#ffdb9a"), "#5a2e10", 0.6);
    shape(c, `M2.6 ${height * 0.35} Q2.2 ${height * 0.5} 2.7 ${height * 0.68}`, null, "rgba(255, 255, 255, 0.45)", 0.6);
    [[4, 0.26, 0.3], [3.4, 0.82, -0.4], [4.6, 0.72, 0.2]].forEach(([x, part, turn]) => oval(c, x, height * part, 0.28, 0.5, "#fff6dc", "rgba(120, 70, 20, 0.5)", 0.15, turn));
    c.restore();
  });
  // Waktu kecil perutnya tidak kelihatan, jadi mustardnya di kepala
  const zigzag = height > 12 ? "M8.2 13.9 L12.2 14.8 L8.2 16 L12.2 17 L8.6 18.2 L11.6 19" : "M7.4 3.3 L8.7 2.2 L10 3.3 L11.3 2.2 L12.6 3.3";
  shape(c, zigzag, null, "#8a5600", 1.5);
  shape(c, zigzag, null, "#ffce2b", 1);
  shape(c, zigzag, null, "rgba(255, 250, 200, 0.7)", 0.3);
}

const COSTUMES = [
  { id: "apron", name: "Celemek", price: 100, front: paintApron },
  { id: "super", name: "Pahlawan", price: 200, back: paintCape, front: paintHeroSuit },
  { id: "bacon", name: "Bacon", price: 350, front: paintBacon },
  { id: "hotdog", name: "Hotdog", price: 500, back: paintBunBack, front: paintBunFront },
].map((costume) => {
  const layers = (body) => ({ back: paintCostumeLayer(body, costume.back), front: paintCostumeLayer(body, costume.front) });
  return { ...costume, small: layers(SMALL_BODY), big: layers(BIG_BODY) };
});

// Sosis lengkap dengan yang dipakai. pose = salah satu gambar di SPRITES.hero, outfit = { hat, costume } berisi id barang.
function drawHero(ctx, pose, box, outfit, flipped = false, scaleX = 1, scaleY = 1) {
  const draw = (sprite, lift = 0) => drawSprite(ctx, sprite, { ...box, y: box.y - lift * PIXEL * scaleY }, flipped, scaleX, scaleY);
  const costume = COSTUMES.find(({ id }) => id === outfit.costume)?.[pose.size];
  const hat = HATS.find(({ id }) => id === outfit.hat);
  if (costume) draw(costume.back);
  draw(pose.body);
  if (costume) draw(costume.front);
  draw(pose.hands);
  if (hat) draw(hat.sprite, pose.body.height - hat.top - hat.sprite.height);
}

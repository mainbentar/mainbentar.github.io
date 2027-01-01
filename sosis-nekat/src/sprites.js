// Semua gambar karakter dan barang, dilukis dengan kurva halus sekali di awal lalu tinggal ditempel tiap frame.
// Ukuran dan posisi di dalam gambar memakai satuan "titik".
const PIXEL = 2; // satu titik = 2 pixel layar
const DETAIL = 8; // satu titik dilukis 8x8 supaya tetap tajam saat diperbesar

const INK = "#3a1d22"; // garis tepi umum
const SKIN_COLORS = { light: "#ffb48a", mid: "#e5673c", dark: "#9c3217", line: "#5e1c10", band: "#4f86ff", bandDark: "#1d3f9e" };
const FIRE_COLORS = { light: "#ff8a6b", mid: "#d3222a", dark: "#7a0c18", line: "#4a0710", band: "#ffe27a", bandDark: "#e09a00" };

function paintSprite(width, height, paint) {
  const image = document.createElement("canvas");
  image.width = width * DETAIL;
  image.height = height * DETAIL;
  const c = image.getContext("2d");
  c.scale(DETAIL, DETAIL);
  c.lineJoin = "round";
  c.lineCap = "round";
  paint(c);
  return { image, width, height };
}

// Warna bergradasi dari titik pertama ke titik kedua
function blend(c, x0, y0, x1, y1, ...colors) {
  const gradient = c.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

// Warna bola: paling terang di kiri atas
function ballColor(c, x, y, radius, ...colors) {
  const gradient = c.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.1, x, y, radius * 1.15);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

// path = fungsi yang membuat jalurnya, atau tulisan jalur SVG
function shape(c, path, fill, line = INK, lineWidth = 0.7) {
  const drawn = typeof path === "string" ? new Path2D(path) : new Path2D();
  if (typeof path === "function") path(drawn);
  if (fill) {
    c.fillStyle = fill;
    c.fill(drawn);
  }
  if (line) {
    c.strokeStyle = line;
    c.lineWidth = lineWidth;
    c.stroke(drawn);
  }
}

function starPath(path, x, y, radius, turn = -Math.PI / 2) {
  for (let i = 0; i < 10; i++) {
    const angle = turn + (i * Math.PI) / 5;
    const r = i % 2 ? radius * 0.43 : radius;
    path.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
  }
  path.closePath();
}

function oval(c, x, y, rx, ry, fill, line = null, lineWidth = 0.6, turn = 0) {
  shape(c, (p) => p.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2), fill, line, lineWidth);
}

// Mata bulat dengan kilau. look = arah pupil.
function eye(c, x, y, rx, ry, look = 0.4, pupil = "#1b1420") {
  oval(c, x, y, rx, ry, "#fff", "rgba(60, 20, 20, 0.55)", 0.3);
  oval(c, x + look, y + 0.15, rx * 0.55, ry * 0.58, pupil);
  oval(c, x + look - 0.22, y - ry * 0.22, 0.26, 0.3, "#fff");
}

// ---- Sosis ----
// Lebarnya 20 titik. Badannya di titik 5 sampai 15, topi di hats.js mengandalkan posisi ini.
const SMALL_BODY = { height: 12, arms: 7, eyeY: 7.3, eyeTall: 1.35, mouthY: 9.2, mouthDeep: 1.3 };
const BIG_BODY = { height: 20, arms: 11, eyeY: 7.8, eyeTall: 1.75, mouthY: 10.4, mouthDeep: 2 };
// hands dan feet = geseran dari pangkal lengan dan dari bawah badan, sisi kiri lalu kanan
const HERO_POSES = {
  stand: { hands: [[3.5, 3], [16.5, 3]], feet: [[7.9, 2.9], [12.1, 2.9]] },
  blink: { hands: [[3.5, 3], [16.5, 3]], feet: [[7.9, 2.9], [12.1, 2.9]], eyesClosed: true },
  stepWide: { hands: [[2, 2.6], [18, 2.2]], feet: [[5.3, 2.5], [14.2, 2.9]] },
  stepClose: { hands: [[4, 3.3], [16, 3.3]], feet: [[9.2, 2.9], [11, 2.7]] },
  jump: { hands: [[1.9, -2.4], [18.1, -2.4]], feet: [[6.6, 2], [11.2, 2.3]] },
};
const WALK_CYCLE = ["stepWide", "stand", "stepClose", "stand"];

function paintHeroBody(body, { feet, eyesClosed }, colors) {
  const { height, eyeY, eyeTall, mouthY, mouthDeep } = body;
  return paintSprite(20, height + 4, (c) => {
    // Kaki dan sepatu
    feet.forEach(([x, down], i) => {
      const hip = i === 0 ? 8.2 : 11.8;
      shape(c, (p) => { p.moveTo(hip, height - 1); p.quadraticCurveTo(hip, height + 1, x, height + down - 0.6); }, null, colors.line, 1.5);
      const top = height + down - 0.9;
      shape(c, (p) => p.roundRect(x - 1.5, top, 3.7, 1.9, [0.9, 1.3, 0.5, 0.5]), blend(c, 0, top, 0, top + 2, "#a8683c", "#56301a"), "#2e170c", 0.45);
    });
    // Ujung ikatan sosis di atas kepala
    shape(c, `M10 1.9 C8.6 1.2 8.2 .4 9 .4 C9.6 .4 9.8 .8 10 1.1 C10.2 .8 10.6 .4 11.2 .4 C12 .4 11.4 1.2 10 1.9Z`, colors.mid, colors.line, 0.4);
    // Badan
    const outline = (p) => p.roundRect(5.1, 1.4, 9.8, height - 1.7, 4.7);
    shape(c, outline, blend(c, 5, 0, 15, 2, colors.light, colors.mid, colors.mid, colors.dark), colors.line, 0.75);
    c.save();
    const inside = new Path2D();
    outline(inside);
    c.clip(inside);
    c.fillStyle = blend(c, 0, height * 0.55, 0, height, "rgba(90, 15, 5, 0)", "rgba(90, 15, 5, 0.4)");
    c.fillRect(5, 0, 10, height);
    // Bekas panggangan
    for (let y = mouthY + mouthDeep + 1.6; y < height - 1.2; y += 2.1) {
      shape(c, (p) => { p.moveTo(7.4, y + 0.9); p.quadraticCurveTo(10, y + 0.5, 12.6, y - 0.5); }, null, "rgba(95, 25, 8, 0.55)", 0.7);
      shape(c, (p) => { p.moveTo(7.4, y + 1.35); p.quadraticCurveTo(10, y + 0.95, 12.6, y - 0.05); }, null, "rgba(255, 215, 180, 0.3)", 0.25);
    }
    c.restore();
    // Kilau di kulitnya
    shape(c, (p) => { p.moveTo(6.5, height > 12 ? 8 : 7.4); p.lineTo(6.5, height - 4); }, null, "rgba(255, 255, 255, 0.5)", 0.7);
    shape(c, (p) => { p.moveTo(7.2, 3); p.quadraticCurveTo(8, 2.3, 9.4, 2.2); }, null, "rgba(255, 255, 255, 0.65)", 0.6);

    // Ikat kepala, ekornya berkibar ke belakang
    const bandColor = blend(c, 5, 4, 15, 6, colors.band, colors.bandDark);
    shape(c, "M5.2 5 C3.6 3.4 2.4 3.6 1.2 2.9 C1.6 4.1 2.6 5 5 5.7Z", colors.band, colors.line, 0.45);
    shape(c, "M5.2 5.2 C3.8 5.4 3.1 6.6 1.9 7.2 C3.4 7.5 4.6 7 5.5 5.9Z", colors.bandDark, colors.line, 0.45);
    shape(c, "M4.9 4 Q10 4.9 15.1 4 L15.1 5.7 Q10 6.7 4.9 5.7Z", bandColor, colors.line, 0.5);
    shape(c, "M5.8 4.6 Q9 5.2 12 5", null, "rgba(255, 255, 255, 0.45)", 0.35);

    // Muka
    [9, 12.4].forEach((x) => {
      if (eyesClosed) shape(c, (p) => p.arc(x, eyeY - 0.3, 1, 0.2, Math.PI - 0.2), null, colors.line, 0.5);
      else eye(c, x, eyeY + eyeTall * 0.1, 1.3, eyeTall);
    });
    [7.4, 13.8].forEach((x) => oval(c, x, mouthY + 0.1, 0.8, 0.5, "rgba(255, 90, 90, 0.45)"));
    const mouth = (p) => { p.moveTo(8.9, mouthY); p.quadraticCurveTo(10.7, mouthY + 0.5, 12.5, mouthY); p.quadraticCurveTo(12.2, mouthY + mouthDeep * 1.25, 10.7, mouthY + mouthDeep * 1.25); p.quadraticCurveTo(9.2, mouthY + mouthDeep * 1.25, 8.9, mouthY); };
    shape(c, mouth, "#5a0f18", colors.line, 0.4);
    oval(c, 10.8, mouthY + mouthDeep * 0.95, 0.9, mouthDeep * 0.28, "#ff7d86");
  });
}

// Lengan dan sarung tangan, lapis sendiri supaya kostum bisa masuk di antaranya
function paintHands({ height, arms }, { hands }, colors) {
  return paintSprite(20, height + 4, (c) => {
    hands.forEach(([x, down], i) => {
      const shoulder = i === 0 ? 5.3 : 14.7;
      shape(c, (p) => { p.moveTo(shoulder, arms + 0.4); p.quadraticCurveTo(x, arms + down * 0.35, x, arms + down * 0.75); }, null, colors.line, 1);
      oval(c, x, arms + down, 1.35, 1.3, ballColor(c, x, arms + down, 1.4, "#ffffff", "#ffffff", "#b9c3da"), "#33384f", 0.45);
    });
  });
}

function createHero(colors) {
  const hero = { small: {}, big: {} };
  Object.entries(HERO_POSES).forEach(([name, pose]) => {
    [["small", SMALL_BODY], ["big", BIG_BODY]].forEach(([size, body]) => {
      hero[size][name] = { size, body: paintHeroBody(body, pose, colors), hands: paintHands(body, pose, colors) };
    });
  });
  return hero;
}

function createMustardColors(light) {
  return {
    ...SKIN_COLORS, light: `hsl(52, 100%, ${light + 24}%)`, mid: `hsl(46, 100%, ${light}%)`, dark: `hsl(36, 95%, ${light - 18}%)`, line: "#6b3d00",
  };
}

// ---- Musuh ----
// Kaki melebar dan merapat bergantian. bottom = garis tanah di gambarnya.
function paintFeet(c, feet, bottom) {
  feet.forEach((x) => shape(c, (p) => p.roundRect(x - 1.7, bottom - 2.3, 3.4, 2.1, [0.8, 0.8, 0.5, 0.5]), blend(c, 0, bottom - 2.3, 0, bottom, "#9a5f38", "#4b2815"), "#2e170c", 0.45));
}

// Arang panggangan, retakannya masih membara
function paintCoal(feet) {
  return paintSprite(14, 12, (c) => {
    paintFeet(c, feet, 12);
    const outline = "M3.4 1.5 L6.4 .5 L10.4 .9 L12.6 2.8 L13.5 6.2 L12.5 9.3 L9.6 10.5 L4.2 10.4 L1.4 9.1 L.5 5.6 L1.5 3Z";
    shape(c, outline, ballColor(c, 7, 5.4, 7.4, "#a39da8", "#65606d", "#3d3945", "#211e28"), "#120f17", 0.7);
    // Bidang-bidang pecahan batunya
    shape(c, "M3.4 1.5 L6.4 .8 L8.4 2.6 L4.6 3.3Z", "rgba(255, 255, 255, 0.28)", null);
    shape(c, "M10.4 1.1 L12.4 2.9 L13.2 6.2 L11.2 4.2Z", "rgba(255, 255, 255, 0.1)", null);
    shape(c, "M1.5 9 L4.2 10.2 L9.6 10.3 L12.4 9.2 L9 8.9 L4.4 9.2Z", "rgba(0, 0, 0, 0.3)", null);
    // Retakan: pijar lebar dulu, lalu garis terang di tengahnya
    const cracks = "M8.3 .9 L7.7 2.2 L8.7 3 M13.1 6.6 L11.9 7.2 L11.6 8.5 L10.7 9.4 M.9 6 L2.1 6.9 L2 8.2 L3.1 9.3 M2.2 2.9 L3.1 3.3";
    [["rgba(255, 90, 10, 0.45)", 1.5], ["#ff7a1c", 0.75], ["#ffe27a", 0.3]].forEach(([color, width]) => shape(c, cracks, null, color, width));
    eye(c, 4.6, 5.6, 1.35, 1.35, 0.4);
    eye(c, 9.4, 5.6, 1.35, 1.35, -0.4);
    // Alis galak menutup atas matanya
    shape(c, "M2.4 3.5 L6.2 5.2 L6 4.2 L2.8 2.8Z", "#120f17", "#120f17", 0.5);
    shape(c, "M11.6 3.5 L7.8 5.2 L8 4.2 L11.2 2.8Z", "#120f17", "#120f17", 0.5);
    shape(c, "M4.4 8 Q7 7.4 9.6 8 Q9.2 9.4 7 9.4 Q4.8 9.4 4.4 8Z", blend(c, 0, 7.6, 0, 9.4, "#ff6a14", "#ffd75e"), "#120f17", 0.45);
    shape(c, "M5.1 7.9 L5.7 8.8 L6.4 7.75Z M7.6 7.75 L8.3 8.8 L8.9 7.9Z", "#fff", null);
  });
}

// Api yang jalan kaki. sway = ujung apinya condong ke mana, tall = setinggi apa.
function paintWalkingFire(feet, sway, tall) {
  return paintSprite(18, 20, (c) => {
    paintFeet(c, feet, 20);
    const flame = (size, fill, line) => {
      c.save();
      c.translate(9, 18.4);
      c.scale(size, size * tall);
      c.translate(-9, -18.4);
      shape(c, `M9 18.4 C4.6 18.4 2.3 15.8 2.3 12.6 C2.3 10 3.7 8.8 ${3.6 + sway * 0.6} 6.2 C5.2 7 6 8.2 6.2 9.4 C6.5 6.4 8 4.2 ${9.4 + sway} 1 C10.4 4 12 5.6 12.3 8.6 C13 7.8 13.3 6.8 ${13.3 + sway * 0.6} 5.4 C15 8 15.7 10.2 15.7 12.6 C15.7 15.8 13.4 18.4 9 18.4Z`, fill, line, 0.7);
      c.restore();
    };
    flame(1, blend(c, 0, 1, 0, 18.4, "#ffb02e", "#ff6a14", "#e0240c"), "#7a1404");
    flame(0.8, blend(c, 0, 4, 0, 18.4, "#ffd84a", "#ff9a1f"), null);
    flame(0.56, blend(c, 0, 8, 0, 18.4, "#fffbe0", "#ffe27a"), null);
    eye(c, 6.7, 12.9, 1.35, 1.4, 0.4);
    eye(c, 11.3, 12.9, 1.35, 1.4, -0.4);
    shape(c, "M4.3 10.8 L8.1 12.5 L7.9 11.5 L4.7 10.1Z", "#7a1404", "#7a1404", 0.5);
    shape(c, "M13.7 10.8 L9.9 12.5 L10.1 11.5 L13.3 10.1Z", "#7a1404", "#7a1404", 0.5);
    shape(c, "M6.3 15.3 Q9 14.7 11.7 15.3 Q11.3 17 9 17 Q6.7 17 6.3 15.3Z", "#5a0c04", "#7a1404", 0.4);
    shape(c, "M7 15.2 L7.6 16.2 L8.3 15Z M9.7 15 L10.4 16.2 L11 15.2Z", "#fff", null);
  });
}

function paintLeafStem(c, x, y) {
  shape(c, `M${x} ${y} C${x - 0.4} ${y - 1.4} ${x + 0.2} ${y - 2.4} ${x + 1} ${y - 2.8}`, null, "#2c6b28", 1);
  shape(c, `M${x - 3.2} ${y + 0.6} Q${x - 1.8} ${y - 1.1} ${x} ${y - 0.5} Q${x + 1.8} ${y - 1.1} ${x + 3.2} ${y + 0.6} Q${x + 1.6} ${y + 0.5} ${x + 1} ${y + 1.7} Q${x} ${y + 0.5} ${x - 1} ${y + 1.7} Q${x - 1.6} ${y + 0.5} ${x - 3.2} ${y + 0.6}Z`, blend(c, 0, y - 1, 0, y + 2, "#8fdc6a", "#3b8a34"), "#1f4d1c", 0.4);
}

function paintPepper() {
  return paintSprite(14, 14, (c) => {
    [4, 9.6].forEach((x) => shape(c, (p) => p.roundRect(x - 1.6, 12, 3.2, 1.8, [0.8, 0.8, 0.5, 0.5]), blend(c, 0, 12, 0, 14, "#9a5f38", "#4b2815"), "#2e170c", 0.45));
    shape(c, "M7 2.5 C10.4 2 12.3 3.2 12 5.8 C11.7 8.6 9.8 10 8.9 11.4 C8.2 12.6 6.6 13.5 4.3 13.2 C5.2 12.5 5.1 11.6 4.2 10.3 C2.8 8.4 2.1 7.4 2 5.8 C1.8 3.2 3.6 2 7 2.5Z", ballColor(c, 7, 6.4, 6.6, "#ffc27a", "#ff7a1c", "#ee5a0c", "#9c3000"), "#571a00", 0.7);
    shape(c, "M3.5 5.2 Q3.5 7 4.8 8.8", null, "rgba(255, 255, 255, 0.6)", 0.7);
    paintLeafStem(c, 7, 2.9);
    eye(c, 5, 6.4, 1.2, 1.3, 0.3);
    eye(c, 9, 6.4, 1.2, 1.3, -0.3);
    shape(c, "M3.4 4.6 L6.2 5.5", null, "#5f2400", 0.7);
    shape(c, "M10.6 4.6 L7.8 5.5", null, "#5f2400", 0.7);
    shape(c, "M5.6 9 Q7 8.1 8.4 9", null, "#571a00", 0.7);
  });
}

// Sayapnya naik atau turun
function paintTomato(wingsUp) {
  return paintSprite(24, 12, (c) => {
    [1, -1].forEach((side) => {
      c.save();
      c.translate(12, 6.4);
      c.scale(side, 1);
      c.rotate(wingsUp ? -0.25 : 0.4);
      shape(c, "M4.6 .6 C6 -2.4 9 -3 11 -2.2 C10.6 -1.4 10.9 -.9 10.9 -.9 C10 -.6 9.9 .1 9.9 .1 C8.8 .2 8.4 .9 8.4 .9 C7 1.6 5.6 1.5 4.6 .6Z", blend(c, 0, -3, 0, 2, "#ffffff", "#b9c8e2"), "#3a4056", 0.45);
      c.restore();
    });
    shape(c, "M12 1.6 C16.4 1 18.3 3.5 18.3 6.3 C18.3 9.7 15.8 11.6 12 11.6 C8.2 11.6 5.7 9.7 5.7 6.3 C5.7 3.5 7.6 1 12 1.6Z", ballColor(c, 12, 6.4, 6.4, "#ffaa98", "#ee3a36", "#d92530", "#7e0d18"), "#4d060e", 0.7);
    oval(c, 8.2, 4.4, 1.5, 0.7, "rgba(255, 255, 255, 0.6)", null, 0, -0.6);
    paintLeafStem(c, 12, 2);
    eye(c, 9.9, 6.2, 1.25, 1.3, 0.35);
    eye(c, 14.1, 6.2, 1.25, 1.3, -0.35);
    shape(c, "M8 4.5 L11.1 5.6", null, "#4d060e", 0.7);
    shape(c, "M16 4.5 L12.9 5.6", null, "#4d060e", 0.7);
    shape(c, "M10.2 9.4 Q12 8.3 13.8 9.4", null, "#4d060e", 0.7);
  });
}

function paintEgg() {
  return paintSprite(12, 14, (c) => {
    shape(c, "M6 .5 C9.4 .5 11.6 5 11.6 8.4 C11.6 11.6 9.2 13.5 6 13.5 C2.8 13.5 .4 11.6 .4 8.4 C.4 5 2.6 .5 6 .5Z", ballColor(c, 6, 7.5, 7, "#ffffff", "#fff8ea", "#f0dcbc", "#b6986c"), "#5d4630", 0.65);
    oval(c, 3.9, 3.9, 0.9, 1.6, "rgba(255, 255, 255, 0.9)", null, 0, 0.4);
    [[9.3, 5, 0.3], [8.6, 11.4, 0.35], [2.3, 9.6, 0.3], [9.9, 9.3, 0.25]].forEach(([x, y, r]) => oval(c, x, y, r, r, "rgba(140, 100, 60, 0.4)"));
    eye(c, 3.9, 7.6, 1.2, 1.3, 0.35, "#b3122a");
    eye(c, 8.1, 7.6, 1.2, 1.3, -0.35, "#b3122a");
    shape(c, "M2.2 5.7 L5.1 6.8", null, "#5d4630", 0.7);
    shape(c, "M9.8 5.7 L6.9 6.8", null, "#5d4630", 0.7);
    shape(c, "M4.2 10.9 Q6 9.7 7.8 10.9", null, "#5d4630", 0.7);
  });
}

// ---- Bos ----
function paintFork() {
  return paintSprite(28, 48, (c) => {
    const steel = blend(c, 1, 0, 27, 0, "#ffffff", "#dfe6f2", "#a9b4c8", "#8794ab", "#5f6b82");
    // Gigi garpu
    [4, 11, 18, 25].forEach((x, i) => {
      const center = i === 0 ? x : i === 3 ? x - 1 : x - (i === 2 ? 0.6 : 0.3);
      shape(c, (p) => { p.moveTo(center - 1.9, 29); p.lineTo(center - 1.7, 43); p.quadraticCurveTo(center - 1.2, 46.5, center, 47.6); p.quadraticCurveTo(center + 1.2, 46.5, center + 1.7, 43); p.lineTo(center + 1.9, 29); }, blend(c, center - 2, 0, center + 2, 0, "#ffffff", "#b4bfd2", "#67748c"), "#2b3242", 0.7);
      shape(c, (p) => { p.moveTo(center - 0.8, 32); p.lineTo(center - 0.7, 43); }, null, "rgba(255, 255, 255, 0.85)", 0.5);
    });
    // Gagang
    shape(c, "M8.4 .6 L19.6 .6 Q21.6 .6 21.6 2.6 L21 14 L7 14 L6.4 2.6 Q6.4 .6 8.4 .6Z", blend(c, 6, 0, 22, 0, "#f59bb0", "#c43a5e", "#a02546", "#5a0f28"), "#3d0717", 0.8);
    shape(c, "M8.6 2.4 L9 12.6", null, "rgba(255, 255, 255, 0.55)", 0.9);
    [4.9, 9.1].forEach((y) => shape(c, (p) => p.roundRect(6.3, y, 15.4, 1.6, 0.6), blend(c, 6, 0, 22, 0, "#fff6bd", "#ffd23f", "#b47a00"), "#6b4300", 0.45));
    // Badan
    shape(c, "M7.2 13.4 L20.8 13.4 C21.4 16 26.9 16.6 27 20 L27 30.4 Q27 31.8 25.6 31.8 L2.4 31.8 Q1 31.8 1 30.4 L1 20 C1.1 16.6 6.6 16 7.2 13.4Z", steel, "#2b3242", 0.9);
    shape(c, "M3 21 Q3.3 18.6 7.4 17 M3 23 L3 29", null, "rgba(255, 255, 255, 0.95)", 1);
    c.globalAlpha = 0.25;
    [[22.5, 27, 3], [20, 29.2, 4], [5, 29.6, 3]].forEach(([x, y, long]) => shape(c, (p) => { p.moveTo(x, y); p.lineTo(x + long, y - 1); }, null, "#2b3242", 0.3)); // goresan logam
    c.globalAlpha = 1;
    eye(c, 9.3, 22, 2.3, 2.4, 0.6, "#c2142c");
    eye(c, 18.7, 22, 2.3, 2.4, -0.6, "#c2142c");
    shape(c, "M5.6 17.9 L12.2 20.7 L11.8 19 L6.2 16.8Z", "#2b3242", "#2b3242", 0.7);
    shape(c, "M22.4 17.9 L15.8 20.7 L16.2 19 L21.8 16.8Z", "#2b3242", "#2b3242", 0.7);
    shape(c, (p) => p.roundRect(8.8, 25.6, 10.4, 3.2, 1.3), "#fff", "#2b3242", 0.7);
    shape(c, "M11.4 25.6 L11.4 28.8 M14 25.6 L14 28.8 M16.6 25.6 L16.6 28.8 M8.8 27.2 L19.2 27.2", null, "#2b3242", 0.4);
  });
}

function paintMeatball() {
  const random = seededRandom(7);
  return paintSprite(28, 28, (c) => {
    oval(c, 14, 14, 13.5, 13.5, ballColor(c, 14, 14, 13.5, "#e3a877", "#b56d42", "#995431", "#54270f"), "#35160a", 0.9);
    c.save();
    c.beginPath();
    c.arc(14, 14, 13, 0, Math.PI * 2);
    c.clip();
    // Permukaan daging cincang: benjolan, lekukan, dan bintik lada
    for (let i = 0; i < 90; i++) {
      const x = random() * 28;
      const y = random() * 28;
      const r = 0.5 + random() * 1.3;
      oval(c, x, y, r * 1.3, r, "rgba(70, 28, 10, 0.2)", null, 0, random() * 3);
      oval(c, x - 0.3, y - 0.35, r * 0.9, r * 0.6, "rgba(255, 205, 160, 0.16)", null, 0, random() * 3);
    }
    for (let i = 0; i < 26; i++) oval(c, random() * 28, random() * 28, 0.28, 0.28, "rgba(40, 15, 5, 0.6)");
    c.restore();
    oval(c, 8.6, 6.4, 3.4, 1.5, "rgba(255, 240, 220, 0.4)", null, 0, -0.6);
    eye(c, 9.4, 12, 2.3, 2.4, 0.6, "#c2142c");
    eye(c, 18.6, 12, 2.3, 2.4, -0.6, "#c2142c");
    shape(c, "M5.8 8.1 L12.4 10.9 L12 9.3 L6.4 7Z", "#35160a", "#35160a", 0.7);
    shape(c, "M22.2 8.1 L15.6 10.9 L16 9.3 L21.6 7Z", "#35160a", "#35160a", 0.7);
    shape(c, "M8.6 17 Q14 16 19.4 17 Q18.8 20.6 14 20.6 Q9.2 20.6 8.6 17Z", "#3a0a0c", "#35160a", 0.7);
    shape(c, "M10 16.85 L11.2 18.8 L12.5 16.6Z M15.5 16.6 L16.8 18.8 L18 16.85Z", "#fff", null);
  });
}

// ---- Barang ----
function paintCoin() {
  return paintSprite(10, 10, (c) => {
    oval(c, 5, 5, 4.6, 4.6, blend(c, 1, 1, 9, 9, "#fff3a8", "#ffc928", "#c98500"), "#8a5600", 0.55);
    oval(c, 5, 5, 3.3, 3.3, blend(c, 1, 1, 9, 9, "#e09c0a", "#ffd84a", "#fff0a0"), "rgba(150, 95, 0, 0.55)", 0.3);
    shape(c, "M5 3.1 L5 6.9", null, "#a86a00", 1.1);
    shape(c, "M4.75 3.1 L4.75 6.9", null, "#fff2b0", 0.4);
    shape(c, (p) => p.arc(5, 5, 4, Math.PI * 1.05, Math.PI * 1.45), null, "rgba(255, 255, 255, 0.9)", 0.5);
  });
}

function paintHeart() {
  return paintSprite(12, 10, (c) => {
    shape(c, "M6 9.6 C2.6 7.2 .4 5.4 .4 3.2 C.4 1.5 1.7 .4 3.2 .4 C4.5 .4 5.5 1.1 6 2.1 C6.5 1.1 7.5 .4 8.8 .4 C10.3 .4 11.6 1.5 11.6 3.2 C11.6 5.4 9.4 7.2 6 9.6Z", ballColor(c, 6, 4.4, 6, "#ff9fae", "#f2304d", "#d81638", "#83051f"), "#56021a", 0.65);
    oval(c, 3, 2.4, 1.25, 0.75, "rgba(255, 255, 255, 0.8)", null, 0, -0.6);
  });
}

function paintBun() {
  return paintSprite(20, 11, (c) => {
    shape(c, (p) => p.roundRect(0.7, 6.3, 18.6, 4.3, [0.8, 0.8, 2.6, 2.6]), blend(c, 0, 6, 0, 10.6, "#f0b766", "#a8622a"), "#5a2e10", 0.6);
    shape(c, "M.4 6.2 Q1.8 7.9 3.4 6.4 Q5.2 8.2 7 6.5 Q8.8 8.2 10.6 6.5 Q12.4 8.2 14.2 6.5 Q16 8.1 17.6 6.4 Q18.8 7.6 19.6 6.2 L18.8 5 L1.2 5Z", blend(c, 0, 5, 0, 8, "#a8ea78", "#459a38"), "#235e1c", 0.45);
    shape(c, "M.8 5.7 C.8 2.2 4 .5 10 .5 C16 .5 19.2 2.2 19.2 5.7 Q10 6.6 .8 5.7Z", blend(c, 4, 0, 12, 7, "#ffdf9e", "#eba550", "#b8702c"), "#5a2e10", 0.6);
    oval(c, 5.6, 2.3, 2.6, 0.7, "rgba(255, 255, 255, 0.5)", null, 0, -0.2);
    [[7.6, 2.9, 0.4], [10.4, 1.7, -0.3], [12.8, 3.2, 0.5], [15.2, 2.5, -0.2], [4.3, 4, 0.2], [10, 4, 0]].forEach(([x, y, turn]) => oval(c, x, y, 0.6, 0.32, "#fff6dc", "rgba(120, 70, 20, 0.5)", 0.15, turn));
  });
}

function paintBottle([light, mid, dark, line], cap, paintLabel) {
  return paintSprite(10, 16, (c) => {
    shape(c, "M4.1 3.6 L4.4 .7 Q5 .2 5.6 .7 L5.9 3.6Z", blend(c, 4, 0, 6, 0, ...cap), line, 0.45);
    shape(c, (p) => p.roundRect(2.9, 3.1, 4.2, 2, 0.6), blend(c, 3, 0, 7, 0, ...cap), line, 0.45);
    shape(c, "M3 5 L7 5 C9 5.4 9.5 6.6 9.5 8 L9.5 14.2 Q9.5 15.6 8.1 15.6 L1.9 15.6 Q.5 15.6 .5 14.2 L.5 8 C.5 6.6 1 5.4 3 5Z", blend(c, 0.5, 0, 9.5, 0, light, mid, mid, dark), line, 0.6);
    oval(c, 5, 10.5, 3.1, 3, "#fffaf0", "rgba(0, 0, 0, 0.25)", 0.25);
    paintLabel(c);
    shape(c, "M1.7 8 L1.7 13.6", null, "rgba(255, 255, 255, 0.6)", 0.6);
  });
}

function paintFlameLabel(c) {
  shape(c, "M5 8.2 C5.3 9.4 6.9 10 6.9 11.3 A1.9 1.8 0 0 1 3.1 11.3 C3.1 10.4 3.8 10.1 4 9.4 C4.4 9.7 4.6 10 4.7 10.4 C5 9.6 5.1 9 5 8.2Z", blend(c, 0, 8, 0, 13, "#ffb020", "#f0401a"), null);
}

function paintStarLabel(c) {
  shape(c, (p) => starPath(p, 5, 10.6, 2.2), blend(c, 3, 8, 7, 13, "#ffd94a", "#e08c00"), "#9a5c00", 0.3);
}

// Kotak bekal: tutup kuning, badan hijau toska bergambar onigiri
function paintBox(lid, base, label) {
  return paintSprite(16, 16, (c) => {
    shape(c, (p) => p.roundRect(0.4, 3.6, 15.2, 12, [0.6, 0.6, 2, 2]), blend(c, 0, 4, 0, 16, ...base), "#14323a", 0.7);
    shape(c, (p) => p.roundRect(0.4, 0.4, 15.2, 4.6, [1.8, 1.8, 0.6, 0.6]), blend(c, 0, 0, 0, 5, ...lid), "#14323a", 0.7);
    shape(c, "M2 1.6 L12 1.6", null, "rgba(255, 255, 255, 0.65)", 0.6);
    shape(c, "M1.7 6.6 L1.7 13", null, "rgba(255, 255, 255, 0.35)", 0.6);
    if (!label) return;
    shape(c, (p) => p.roundRect(6.4, 3.9, 3.2, 2.1, 0.6), blend(c, 0, 4, 0, 6, "#ffffff", "#b4bfd2"), "#14323a", 0.4);
    shape(c, "M8 6.9 C9.2 6.9 12.3 11.4 12.3 12.6 Q12.3 14 11 14 L5 14 Q3.7 14 3.7 12.6 C3.7 11.4 6.8 6.9 8 6.9Z", blend(c, 5, 7, 10, 14, "#ffffff", "#dfe5ec"), "#14323a", 0.45);
    shape(c, (p) => p.roundRect(6.5, 11, 3, 3, 0.3), "#24343a", null);
  });
}

function paintCloud() {
  const puffs = [[4, 6.4, 2.6], [7.4, 4.6, 3.4], [11.8, 3.8, 3.5], [15.4, 5.8, 2.9], [10, 6.4, 3]];
  return paintSprite(20, 10, (c) => {
    puffs.forEach(([x, y, r]) => oval(c, x, y + 0.5, r, r, "rgba(170, 200, 225, 0.55)"));
    puffs.forEach(([x, y, r]) => oval(c, x, y, r, r, ballColor(c, x, y, r, "#ffffff", "#ffffff", "#e9f3fb")));
  });
}

const SPRITES = {
  hero: createHero(SKIN_COLORS),
  fireHero: createHero(FIRE_COLORS),
  mustardHeroes: [44, 53, 62, 71, 62, 53].map((light) => createHero(createMustardColors(light))),
  enemy: [[2.8, 11.2], [4.8, 9.2]].map(paintCoal),
  walkingFire: [[0.9, 0.95], [-0.3, 1], [-1, 0.91], [0.3, 0.98]].map(([sway, tall], i) => paintWalkingFire(i % 2 ? [6.8, 11.2] : [4.8, 13.2], sway, tall)),
  pepper: [paintPepper()],
  tomato: [paintTomato(true), paintTomato(false)],
  egg: [paintEgg()],
  coin: paintCoin(),
  heart: paintHeart(),
  bun: paintBun(),
  sauce: paintBottle(["#ff8f7d", "#dc2433", "#7c0b1c", "#4d0410"], ["#a6ec80", "#3b8a34"], paintFlameLabel),
  mustard: paintBottle(["#fff3a0", "#ffc61a", "#b87800", "#6b3d00"], ["#ff8f7d", "#b3121f"], paintStarLabel),
  box: paintBox(["#fff1a0", "#ffc928", "#d08f00"], ["#6fe3d8", "#1fa5a0", "#0d5f60"], true),
  emptyBox: paintBox(["#b9ada0", "#8b7f72"], ["#94897d", "#5d554c"], false),
  cloud: paintCloud(),
  boss: paintFork(),
  meatball: paintMeatball(),
};

// Acak tapi selalu sama tiap game dibuka, untuk tekstur
function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

// Kaki gambar ditempel ke dasar box dan gambarnya di tengah, jadi boleh lebih besar dari area tabrakan
function drawSprite(ctx, sprite, box, flipped = false, scaleX = 1, scaleY = 1) {
  const width = sprite.width * PIXEL;
  const height = sprite.height * PIXEL;
  ctx.save();
  ctx.translate(Math.round(box.x + box.w / 2), Math.round(box.y + box.h));
  ctx.scale(flipped ? -scaleX : scaleX, scaleY);
  ctx.drawImage(sprite.image, -width / 2, -height, width, height);
  ctx.restore();
}

// Detik, khusus untuk animasi hiasan
function animationTime() {
  return performance.now() / 1000;
}

function drawSpinningCoin(ctx, box) {
  const turn = Math.cos(animationTime() * 5 + box.x * 0.02);
  drawSprite(ctx, SPRITES.coin, { ...box, y: box.y + 2 }, false, Math.max(0.12, Math.abs(turn)));
}

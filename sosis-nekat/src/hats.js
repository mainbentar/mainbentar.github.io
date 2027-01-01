// Barang di toko, cuma hiasan. Gambarnya selebar sosisnya (20 titik) supaya posisinya langsung pas.
// top = baris pertama gambar dihitung dari ujung atas sosis, minus = di atas kepala.
function paintChefHat(c) {
  const white = blend(c, 4, 0, 16, 2, "#ffffff", "#ffffff", "#c3cee0");
  shape(c, "M6.3 5.6 C3.4 5 3.2 1.8 6 1.7 C6.6 .1 9 -.1 10 1 C11 -.1 13.4 .1 14 1.7 C16.8 1.8 16.6 5 13.7 5.6Z", white, "#3c4460", 0.55);
  shape(c, "M8 2.6 L8.3 5 M10 2.3 L10 5 M12 2.6 L11.7 5", null, "rgba(90, 105, 140, 0.45)", 0.35);
  shape(c, "M5.9 5.2 Q10 6.2 14.1 5.2 L13.9 7.3 Q10 8.3 6.1 7.3Z", white, "#3c4460", 0.55);
}

function paintGlasses(c) {
  shape(c, "M5.2 1.7 L7.6 1.5 M13.8 1.5 L14.8 1.7", null, "#14121c", 0.6);
  [9, 12.4].forEach((x) => {
    shape(c, (p) => p.roundRect(x - 1.55, 1, 3.1, 2.9, [0.6, 0.6, 1.3, 1.3]), blend(c, x - 1, 1, x + 1, 4, "#5b6fa8", "#1b1a2c", "#0c0b14"), "#14121c", 0.5);
    shape(c, (p) => { p.moveTo(x - 0.8, 2.6); p.lineTo(x + 0.1, 1.5); }, null, "rgba(255, 255, 255, 0.8)", 0.35);
  });
  shape(c, "M10.4 1.5 L11 1.5", null, "#14121c", 0.7);
}

function paintFriedEgg(c) {
  shape(c, "M3.4 3.6 C2.6 2.2 5 1.9 6.4 1.6 C8 .5 11.6 .4 13.2 1.5 C15 1.6 17.2 2.4 16.5 3.8 C16 5 14.4 4.4 13.4 5 C12.8 6 11.6 5.4 10.8 4.9 C9.4 4.6 8.8 6 7.4 5.4 C6.4 4.6 4.2 5 3.4 3.6Z", blend(c, 0, 0, 0, 6, "#ffffff", "#ffffff", "#d9dfe8"), "#7a5a34", 0.5);
  oval(c, 9.8, 2.1, 2.5, 1.5, ballColor(c, 9.8, 2.1, 2.3, "#fff3a0", "#ffc61a", "#f09000"), "rgba(160, 85, 0, 0.6)", 0.3);
  oval(c, 9, 1.5, 0.8, 0.35, "rgba(255, 255, 255, 0.9)");
}

function paintCowboyHat(c) {
  const leather = blend(c, 4, 0, 16, 4, "#d79a63", "#a0642f", "#5f3413");
  shape(c, "M6.3 6.4 C6.2 3.4 6.4 .6 8 .6 C9 .6 9.4 1.5 10 1.5 C10.6 1.5 11 .6 12 .6 C13.6 .6 13.8 3.4 13.7 6.4Z", leather, "#3b1d08", 0.55);
  shape(c, "M6.2 4.3 Q10 5.2 13.8 4.3 L13.8 5.7 Q10 6.6 6.2 5.7Z", blend(c, 6, 0, 14, 0, "#ff6b5e", "#a30f22"), "#4d0410", 0.35);
  shape(c, "M.8 3.9 C1.6 5.4 4.4 5.8 6.4 5.7 Q10 6.4 13.6 5.7 C15.6 5.8 18.4 5.4 19.2 3.9 C19.3 6.3 15 7.7 10 7.7 C5 7.7 .7 6.3 .8 3.9Z", leather, "#3b1d08", 0.55);
}

function paintWizardHat(c) {
  shape(c, "M5.9 9.4 C7.4 6.6 8 3.4 10.2 1.6 C11.4 .6 13 .6 14 1.6 C12.8 1.7 12.3 2.2 12.5 3.2 C12.8 5.4 13.4 7.6 14.1 9.4Z", blend(c, 6, 0, 14, 3, "#a985f2", "#6a3cc6", "#35177c"), "#1f0b4d", 0.55);
  [[9.6, 5.4, 0.7], [11.4, 3.3, 0.5], [12, 6.6, 0.6]].forEach(([x, y, r]) => {
    shape(c, `M${x} ${y - r} L${x} ${y + r} M${x - r} ${y} L${x + r} ${y}`, null, "#ffe98a", 0.4);
  });
  shape(c, "M6 7.9 Q10 8.9 14 7.9 L14.2 9.3 Q10 10.2 5.7 9.3Z", blend(c, 6, 0, 14, 0, "#fff0a0", "#d99a00"), "#6b4300", 0.35);
  shape(c, "M2.6 9.4 Q10 10.9 17.4 9.4 Q17 10.8 10 10.8 Q3 10.8 2.6 9.4Z", blend(c, 3, 0, 17, 0, "#8f63e6", "#3d1b8c"), "#1f0b4d", 0.5);
}

function paintCrown(c) {
  shape(c, "M4.9 6.6 L4.3 1.6 L7.3 3.9 L10 .7 L12.7 3.9 L15.7 1.6 L15.1 6.6Z", blend(c, 4, 0, 16, 5, "#fff6b8", "#ffcc2a", "#bb7a00"), "#6b4300", 0.55);
  shape(c, "M5.2 5.6 Q10 6.4 14.8 5.6", null, "rgba(130, 80, 0, 0.6)", 0.4);
  [[4.3, 1.5], [10, 0.8], [15.7, 1.5]].forEach(([x, y]) => oval(c, x, y, 0.6, 0.6, "#fff6b8", "#6b4300", 0.3));
  oval(c, 10, 4.3, 0.95, 1.05, ballColor(c, 10, 4.3, 1, "#ff9fae", "#e01c3c", "#7c0420"), "#56021a", 0.3);
  [7.1, 12.9].forEach((x) => oval(c, x, 4.9, 0.5, 0.55, "#4f9bff", "#123a7a", 0.25));
}

const HATS = [
  { id: "chef", name: "Topi koki", price: 50, top: -5, height: 9, paint: paintChefHat },
  { id: "glasses", name: "Kacamata", price: 100, top: 5, height: 4.5, paint: paintGlasses },
  { id: "egg", name: "Telur ceplok", price: 150, top: -2, height: 6, paint: paintFriedEgg },
  { id: "cowboy", name: "Topi koboi", price: 250, top: -4, height: 8, paint: paintCowboyHat },
  { id: "wizard", name: "Topi penyihir", price: 350, top: -8, height: 11, paint: paintWizardHat },
  { id: "crown", name: "Mahkota", price: 400, top: -4, height: 7, paint: paintCrown },
].map((hat) => ({ ...hat, sprite: paintSprite(20, hat.height, hat.paint) }));

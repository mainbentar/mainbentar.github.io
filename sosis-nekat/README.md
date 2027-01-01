# Sosis Nekat

Game platformer simpel di browser. HTML Canvas + JavaScript polos, tanpa install apa pun.

## Cara main

Klik dua kali `index.html`.

- Gerak: panah kiri/kanan atau A/D
- Lompat: Spasi
- Tembak (setelah dapat saus sambal): F
- Musik nyala/mati: M
- Efek suara nyala/mati: N (pilihan musik dan efek suara diingat)
- Jeda, musik, dan efek suara juga bisa lewat tombol ikon di kanan atas
- Jeda: Esc. Di layar jeda: Esc atau Enter lanjut, R ulang stage, Q ke menu
- Balik ke menu dari layar menang atau game over: Esc
- Setelah menang: Enter untuk lanjut, R untuk ulang stage
- Ke halaman depan semua game: tombol "Semua game" di menu (butuh internet)

Di HP: pakai tombol di layar. Tampilannya selalu landscape, jadi miringkan HP-nya. Tombol Tembak muncul setelah dapat saus sambal. Stage dan layar menang tinggal diketuk (di komputer bisa diklik).

Pilih stage di layar judul. Stage berikutnya terbuka setelah yang sebelumnya tamat, dan progresnya tersimpan di browser.

Sampai ke bendera untuk menang. Koin itu skor, tidak wajib diambil semua.
Layar cuma bisa maju. Yang sudah lewat dari layar tidak bisa didatangi lagi, kecuali setelah mati dan balik ke checkpoint.
Arang jalan bisa dikalahkan dengan diinjak dari atas. Api jalan tidak bisa diinjak: tembak, tabrak saat kebal, atau hindari.
Kena musuh dari samping, kobaran api, atau jatuh ke air: nyawa berkurang satu, balik ke checkpoint terakhir (atau posisi awal), koin tetap.

- Nyawa: mulai dari 3, maksimal 5. Habis = ulang stage dari awal.
- Hati: tambah satu nyawa (kalau sudah 5, tidak bertambah). Tidak muncul lagi setelah mati.
- Roti hot dog: badan jadi besar dan tahan satu kali kena.
- Saus sambal: badan besar dan bisa menembak. Kena sekali langsung balik kecil.
- Kotak bekal: sundul dari bawah, isinya koin atau roti yang jalan sendiri.
- Mustard emas: kebal 8 detik, musuh yang ditabrak kalah.
- Bos garpu (stage 5): hindari tanda merah tempat dia mendarat, lompati gelombang kejutnya, lalu injak saat dia nancep. Tiga kali kena dia kalah dan bendera finish muncul. Bola api tidak mempan. Kalau mati, nyawa bosnya penuh lagi.

### Mode Nekat

Peta acak tanpa akhir, selalu terbuka dari menu. Skornya jarak dalam meter dan rekornya tersimpan.
Mulai dengan 3 nyawa, checkpoint kira-kira tiap 125 meter, tiap 50 koin dapat satu nyawa, dan makin jauh makin susah.
Setelah game over petanya baru lagi.

Tema dan lagu ganti tiap checkpoint. Di 250, 750, 1.250 meter dan seterusnya ada Bakso Gelinding: lompati, tunggu dia
pusing setelah nabrak tembok, lalu injak (hadiah 10 koin). Di tiap 500 meter ada garpu raksasa (hadiah satu nyawa).
Makin jauh bosnya makin galak.

Musuh khusus mode ini mulai muncul setelah 150 meter: cabai loncat, tomat terbang, dan telur gantung yang jatuh kalau
didekati. Semuanya bisa diinjak. Menginjak musuh beruntun tanpa menyentuh tanah jadi kombo: injakan ke-2 dapat 2 koin,
ke-3 dapat 3 koin, dan seterusnya. Tahan tombol lompat saat menginjak supaya mantul lebih tinggi.

Tiap 70 sampai 120 meter ada kejadian dadakan, dengan tulisan peringatan dulu: hujan koin, angin kencang (mendorong ke
arah panahnya), atau saus tumpah yang mengejar dari kiri. Tidak pernah muncul di arena bos.

### Toko

Semua koin yang diambil di stage dan Mode Nekat masuk dompet. Di toko (dari menu) koinnya bisa dibelanjakan untuk topi dan
kostum, dan keduanya bisa dipakai bareng. Semuanya cuma hiasan.

Air tetap mematikan walaupun sedang besar atau kebal. Roti (termasuk yang dari kotak bekal), saus sambal, dan mustard muncul lagi setelah mati.

## Struktur

| File | Isi |
|------|-----|
| `index.html` | Halaman dan urutan script |
| `hp.html` | Bingkai untuk HP, supaya game selalu landscape |
| `style.css` | Tampilan halaman |
| `src/input.js` | Keyboard |
| `src/touch.js` | Tombol ikon di layar: jeda, musik, efek suara, menu, dan tombol gerak untuk HP |
| `src/fullscreen.js` | Tombol layar penuh, otomatis di HP |
| `src/sounds.js` | Efek suara, dibuat dari kode (tanpa file audio) |
| `src/music.js` | Musik latar: menu, tiap stage, Mode Nekat, menang, menang lawan bos, dan game over |
| `src/sprites.js` | Gambar karakter, bos, dan barang (dilukis dengan kurva, tanpa file gambar) |
| `src/ground.js` | Tekstur tanah dan rumput, bayangan di bawah kaki |
| `src/background.js` | Langit siang dan malam, awan, bukit, dan air |
| `src/effects.js` | Percikan, debu, konfeti, tulisan melayang, layar bergetar |
| `src/level.js` | Peta semua stage (digambar pakai teks), kecepatan musuhnya, dan warna langitnya |
| `src/player.js` | Gerak, lompat, tabrakan, nyawa |
| `src/items.js` | Koin, hati, roti, mustard, saus sambal, kobaran api, checkpoint, garis finish |
| `src/blocks.js` | Kotak bekal (bisa berisi koin atau roti) |
| `src/enemies.js` | Arang dan api yang jalan bolak-balik, plus cabai, tomat, dan telur untuk Mode Nekat |
| `src/boss.js` | Bos garpu raksasa dan bakso gelinding |
| `src/fireballs.js` | Bola api |
| `src/endless.js` | Mode Nekat: potongan peta, penyambung acak, skor jarak |
| `src/happenings.js` | Kejadian dadakan di Mode Nekat |
| `src/hats.js` | Gambar topi dan aksesori |
| `src/costumes.js` | Gambar kostum, dan sosis lengkap dengan yang dipakai |
| `src/shop.js` | Layar toko dan dompet koin |
| `src/keys.js` | Gambar tombol keyboard untuk petunjuk |
| `src/menu.js` | Layar judul, pilih stage, simpan progres |
| `src/main.js` | Game loop, ganti stage, kamera, skor, layar menang |

# Kabur dari Kos

Game top-down di browser: pindah kos diam-diam tengah malam. HTML Canvas dan JavaScript polos, tanpa install apa pun dan tanpa internet.

## Cara main

Klik dua kali `index.html`, lalu pilih kos.

Ambil semua barangmu, lalu lari ke gerbang sebelum ojeknya pergi. Gerbang baru terbuka kalau barangnya sudah lengkap.

- Gerak: panah atau WASD
- Di HP: geser jari di layar. Tampilannya selalu landscape, jadi miringkan HP-nya
- Ulang: R
- Pilih kos lain: Esc
- Suara nyala/mati: M, atau tombol pengeras suara di atas denah
- Ke halaman depan semua game: tombol "Semua game" di kiri atas (butuh internet)

## Aturan

- Cahaya senter itu jarak pandang penjaga. Kena cahaya sebentar masih dicurigai (`?`), lebih lama langsung dikejar (`!`).
- Dinding menghalangi pandangan. Kasur, meja, dan tanaman tidak.
- Lemari bisa buat sembunyi, asal tidak ada yang melihat kamu masuk.
- Larimu sedikit lebih cepat dari penjaga. Kalau dia kehilangan jejak, dia mencari sebentar lalu patroli lagi.
- Kalah kalau tertangkap atau waktunya habis.

Ada tiga kos yang makin susah, dan semuanya bisa langsung dipilih. Waktu tercepat tiap kos tersimpan di browser dan muncul di papan pilih kos.

Langkah penjaga terdengar makin keras waktu dia mendekat, jadi suara ikut membantu.

## Isi folder

- `index.html`: halaman
- `hp.html`: bingkai untuk HP, supaya game selalu landscape
- `style.css`: tampilan
- `icon.svg`: ikon tab browser
- `src/levels.js`: denah, barang, dan rute patroli tiap kos
- `src/game.js`: aturan main
- `src/draw.js`: gambar
- `src/sounds.js`: suara
- `src/main.js`: tombol, sentuhan, papan pesan, dan rekor

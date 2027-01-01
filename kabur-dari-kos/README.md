# Kabur dari Kos

Game top-down di browser: pindah kos diam-diam tengah malam. HTML Canvas dan JavaScript polos, tanpa install apa pun dan tanpa internet.

## Cara main

Klik dua kali `index.html`, lalu pilih kos.

Ambil semua barangmu, lalu lari ke gerbang sebelum ojeknya pergi. Gerbang baru terbuka kalau barangnya sudah lengkap.

- Gerak: panah atau WASD
- Di HP: pakai joystick di kiri bawah, atau geser jari di mana saja. Joystick meredup kalau tidak dipakai. Tampilannya selalu landscape, jadi miringkan HP-nya
- Ulang: R
- Jeda: Esc, atau tombol jeda di kanan atas. Di layar jeda: Esc lanjut, R ulang, Q ke menu
- Suara nyala/mati: M, atau tombol pengeras suara di atas denah
- Ke halaman depan semua game: tombol "Semua game" di kiri atas (butuh internet)

## Aturan

- Cahaya senter itu jarak pandang penjaga. Kena cahaya sebentar masih dicurigai (`?`), lebih lama langsung dikejar (`!`).
- Dinding menghalangi pandangan. Kasur, meja, dan tanaman tidak.
- Lemari bisa buat sembunyi, asal tidak ada yang melihat kamu masuk.
- Larimu sedikit lebih cepat dari penjaga. Kalau dia kehilangan jejak, dia mencari sebentar lalu patroli lagi.
- Kalah kalau tertangkap atau waktunya habis.

Ada tiga kos yang makin susah, dan semuanya bisa langsung dipilih. Waktu tercepat tiap kos tersimpan di browser dan muncul di papan pilih kos.

Langkah penjaga terdengar makin keras waktu dia mendekat, jadi suara ikut membantu. Musiknya mencekam dan beda di tiap kos, berubah jadi cepat waktu kamu dikejar, dan makin cepat di 15 detik terakhir.

## Mode Nekat

Kosnya tidak habis-habis. Denah, jenis tempat, barang, penjaga, rute patroli, target, dan waktunya dibuat acak tiap malam, makin lama makin susah. Skornya jumlah kos yang berhasil dilewati.

- Nyawa 3. Gagal = nyawa berkurang dan denah yang sama diulang. Habis = mulai lagi dari malam pertama dengan denah baru.
- Targetnya ganti-ganti: ambil semua barang, ambil sebagian saja, atau ambil berurutan (yang belum gilirannya kelihatan pudar).
- Tiap malam ketiga ada tantangan berhadiah 1 nyawa (maksimal 5): jangan sampai dikejar, jangan masuk lemari, atau sisakan waktu.
- Tiap denah dicoba dulu oleh pencari jalan. Yang dipakai cuma denah yang punya rute sampai gerbang tanpa kena senter sama sekali.
- Tombol R tidak berlaku di sini. Ke menu berarti mulai lagi dari malam pertama.
- Tiap kamar paling banyak punya satu kasur, satu meja, dan satu lemari. Ruangan terbesar jadi ruang makan.

## Isi folder

- `index.html`: halaman
- `hp.html`: bingkai untuk HP, supaya game selalu landscape
- `style.css`: tampilan
- `icon.svg`: ikon tab browser
- `src/levels.js`: denah, barang, dan rute patroli tiap kos
- `src/game.js`: aturan main
- `src/draw.js`: gambar
- `src/nekat.js`: Mode Nekat: pembuat denah acak dan pencari jalannya
- `src/sounds.js`: efek suara
- `src/music.js`: musik latar
- `src/fullscreen.js`: tombol layar penuh, otomatis di HP
- `src/main.js`: tombol, sentuhan, papan pesan, dan rekor

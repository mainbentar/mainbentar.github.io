# Tebak Kata Harian

Game tebak kata bahasa Indonesia di browser. HTML, CSS, dan JavaScript polos, tanpa install apa pun dan tanpa internet.

## Cara main

Klik dua kali `index.html`. Tebak satu kata 5 huruf dalam 6 kali coba.

Setelah tiap tebakan, hurufnya ditandai seperti menandai tanggal di kalender:

- Bulatan biru: huruf ada dan posisinya benar
- Cincin oranye: huruf ada, tapi posisinya salah
- Dicoret abu-abu: huruf tidak ada (atau jumlahnya di tebakan kelebihan)

Ketik pakai keyboard fisik (huruf, Enter, Backspace) atau ketuk keyboard di layar.

## Mode

- **Kata hari ini**: satu kata per tanggal, ikut jam perangkat. Tebakan tersimpan di browser, jadi aman kalau halaman ditutup.
- **Main bebas**: kata acak, bisa diulang terus lewat tombol "Main lagi". Tidak disimpan.

Link "Semua game" membuka halaman depan berisi game lainnya (butuh internet).

## Musik

Lima lagu santai yang bergantian terus, dibuat langsung oleh browser. Tiap lagu diputar dua kali, lalu ganti. Tombol speaker di kanan atas mematikan dan menyalakan musik, pilihannya tersimpan di browser.

Browser baru mengizinkan suara setelah halaman disentuh, jadi musiknya mulai saat pemain mengetik atau mengetuk pertama kali. Lagunya ada di `SONGS` di `src/music.js`.

## Bagikan hasil

Setelah selesai, tombol "Salin hasil" menyalin ringkasan berisi tanda warna saja, tanpa huruf. Tinggal tempel di chat, jawabannya tidak bocor.

Link game ikut disalin. Kalau alamat online-nya pindah, ganti `GAME_URL` di `src/game.js`.

## Perlu diketahui

- Tebakan boleh 5 huruf apa saja, tidak dicek ke kamus.
- Jawaban diambil dari 673 kata di `src/words.js`. Kata harian baru terulang setelah semuanya terpakai.
- Menambah atau menghapus kata di daftar itu mengubah kata harian, termasuk kata hari ini. Jumlah kata jangan kelipatan 211, supaya semua kata tetap kebagian.

## Isi folder

- `index.html`: halaman
- `style.css`: tampilan
- `icon.svg`: ikon tab browser
- `src/words.js`: daftar kata
- `src/game.js`: aturan, simpanan, dan kontrol
- `src/music.js`: musik latar dan tombolnya

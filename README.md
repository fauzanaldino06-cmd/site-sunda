# Sunda Kreatif — Situs Sunda Interaktif

Cara menjalankan (mode statis):

1. Buka file `index.html` di peramban (double-click atau `Open with`).
2. Halaman Beranda menampilkan angklung interaktif — klik tiap tab untuk memainkan nada.
3. Di halaman `gallery.html`, gunakan tombol `Pilih File` untuk menambahkan foto lokal. Foto akan muncul di slider.

Menjalankan dengan backend (opsional — menambahkan penyimpanan dan endpoint API):

1. Pastikan Node.js (v14+) terpasang.
2. Buka terminal di folder proyek dan jalankan:

```bash
npm install
npm start
```

3. Server akan berjalan di `http://localhost:3000`. Saat server aktif:
	- Upload di `gallery.html` akan mengirim file ke `/api/upload` dan menyimpan ke `assets/images`.
	- Form Kontak akan mengirim data ke `/api/contact` dan menyimpan ke database SQLite.
	- Daftar gambar dapat dilihat via `/api/images`.

Catatan:
- Jika tidak menjalankan server, situs tetap berfungsi secara lokal dengan preview gambar di browser tapi tanpa penyimpanan permanen.
- Untuk menambahkan foto permanen secara manual, simpan file di `assets/images`.

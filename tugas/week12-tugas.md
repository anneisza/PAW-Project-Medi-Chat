# TUGAS PRAKTIKUM WEEK 12

## IMPLEMENTASI DAN PENGUJIAN KEAMANAN APLIKASI

**Project:** Medi-Chat

---

## 1. Validasi Input Server-Side

Pengujian dilakukan untuk memastikan backend mampu menangani dan menolak input yang tidak valid tanpa hanya mengandalkan validasi frontend.

### 1.1 Memasukkan Angka Sangat Besar

**Input:**

- Nama Tindakan: Pemeriksaan Umum
- Tarif: 999999999999999999999

**Screenshot Hasil:**

![Validasi Angka Besar](./images/validasi-angka-besar-hasil.png)

**Hasil dan Analisis:**

Server menolak input dan menampilkan pesan "Tarif harus bilangan bulat 0 atau lebih" dengan HTTP status 400.

Validasi server-side berhasil menolak nilai tarif yang melebihi batas angka yang ditentukan.

**Status: Berhasil.**

### 1.2 Mengosongkan Salah Satu Field

**Input:**

- Nama Tindakan: Pemeriksaan Umum
- Tarif: Kosong

**Screenshot Input:**

![Input Field Kosong](./images/validasi-field-kosong-input.png)

**Screenshot Hasil:**

![Hasil Field Kosong](./images/validasi-field-kosong-hasil.png)

**Hasil dan Analisis:**

Server menolak input dan menampilkan pesan bahwa tarif wajib diisi.

Hal ini menunjukkan bahwa backend mampu memeriksa kelengkapan field wajib sebelum memproses data.

**Status: Berhasil.**

### 1.3 Memasukkan Tipe Data yang Salah

**Input:**

- Nama Tindakan: Pemeriksaan Umum
- Tarif: abcdef

**Screenshot Input:**

![Input Tipe Data Salah](./images/validasi-tipe-data-input.png)

**Screenshot Hasil:**

![Hasil Tipe Data Salah](./images/validasi-tipe-data-hasil.png)

**Hasil dan Analisis:**

Server menolak input tarif berupa huruf dan menampilkan pesan "Tarif harus bilangan bulat 0 atau lebih".

Hal ini menunjukkan bahwa backend mampu memvalidasi tipe data yang diterima dan menolak input yang tidak sesuai dengan ketentuan.

**Status: Berhasil.**

### 1.4 Mengirim Seluruh Input Kosong

**Input:**

- Nama Tindakan: Kosong
- Tarif: Kosong

**Screenshot Input:**

![Seluruh Input Kosong](./images/validasi-input-kosong-input.png)

**Screenshot Hasil:**

![Hasil Seluruh Input Kosong](./images/validasi-input-kosong-hasil.png)

**Hasil dan Analisis:**

Server menolak permintaan dan memberikan pesan kesalahan bahwa nama dan tarif wajib diisi.

Hal ini menunjukkan bahwa validasi server-side mampu memeriksa kelengkapan seluruh field meskipun validasi bawaan browser tidak digunakan.

**Status: Berhasil.**

### 1.5 Mekanisme Perlindungan

Validasi dilakukan menggunakan fungsi `validate()` pada file `utils/validate.js`.

Backend melakukan pemeriksaan terhadap:

- Kelengkapan field wajib.
- Kesesuaian tipe data.
- Panjang karakter input.
- Batas maksimum nilai angka.

Form pengujian menggunakan atribut `novalidate` sehingga validasi tetap dilakukan oleh server meskipun validasi bawaan browser dilewati.

Halaman demo tidak melakukan penyimpanan data ke database. Pengujian penyimpanan input tidak valid pada endpoint CRUD asli belum dilakukan secara terpisah.

---

## 2. Input Sanitization

Pengujian dilakukan untuk mengetahui bagaimana aplikasi menangani spasi tambahan dan markup HTML pada input pengguna.

### 2.1 Pengujian Spasi Berlebih

**Input:** Teks Deni Lestari dengan spasi tambahan.

**Screenshot Hasil:**

![Sanitasi Spasi](./images/sanitasi-spasi-hasil.png)

**Hasil dan Analisis:**

Jumlah karakter sebelum sanitasi adalah 20 karakter, sedangkan setelah sanitasi menjadi 15 karakter.

Fungsi `trim()` berhasil menghapus lima spasi berlebih di akhir teks tanpa mengubah isi utama.

Spasi yang berada di tengah teks tetap dipertahankan.

**Status: Berhasil.**

### 2.2 Pengujian Markup HTML

**Input:** `<b>tes</b>`

**Screenshot Hasil:**

![Sanitasi HTML](./images/sanitasi-html-hasil.png)

**Hasil dan Analisis:**

Jumlah karakter sebelum dan sesudah sanitasi tetap 10 karakter karena fungsi `trim()` tidak menghapus markup HTML.

Auto-escaping EJS membuat markup HTML ditampilkan sebagai teks biasa dan tidak diproses sebagai elemen HTML.

Hal ini menunjukkan bahwa sanitasi spasi dan HTML escaping memiliki fungsi yang berbeda dalam pengamanan aplikasi.

**Status: Output ditampilkan dengan aman.**

### 2.3 Mekanisme Perlindungan

Sanitasi input dilakukan menggunakan fungsi:

```javascript
const sesudah = sebelum.trim();
```

Fungsi tersebut menghapus spasi yang tidak diperlukan pada awal dan akhir teks.

Keamanan tampilan markup HTML ditangani menggunakan auto-escaping EJS agar input pengguna tidak langsung diproses sebagai elemen HTML.

---

## 3. HTML Escaping

Pengujian dilakukan untuk membandingkan penggunaan Auto-Escape dan Raw HTML pada template EJS.

### 3.1 Pengujian Tag HTML Bold

**Payload:** `<b>apa gitu</b>`

**Screenshot Hasil:**

![HTML Escaping Bold](./images/escaping-bold-hasil.png)

**Hasil dan Analisis:**

Pada bagian Auto-Escape, tag HTML ditampilkan sebagai teks biasa.

Pada bagian Raw HTML, browser memproses tag HTML sehingga tulisan "apa gitu" ditampilkan dalam bentuk tebal.

Perbedaan tersebut menunjukkan bahwa Auto-Escape mencegah markup HTML diproses secara langsung, sedangkan Raw HTML memungkinkan browser merender elemen HTML.

**Status: Berhasil.**

### 3.2 Pengujian Tag HTML Image

**Payload:** `<img src=x onerror=alert(1)>`

**Screenshot Hasil:**

![HTML Escaping Image](./images/escaping-image-hasil.png)

**Hasil dan Analisis:**

Auto-Escape menampilkan seluruh payload sebagai teks biasa, sedangkan Raw HTML memproses tag sebagai elemen gambar sehingga muncul ikon gambar rusak.

JavaScript tidak dijalankan karena demonstrasi Raw HTML menggunakan iframe dengan atribut sandbox.

Penggunaan Raw HTML tanpa perlindungan tambahan berpotensi menimbulkan kerentanan XSS.

**Status: Berhasil.**

### 3.3 Perbandingan Auto-Escape dan Raw HTML

| Aspek       | Auto-Escape     | Raw HTML              |
| ----------- | --------------- | --------------------- |
| Sintaks EJS | `<%= input %>`  | `<%- input %>`        |
| Tag HTML    | Teks biasa      | Diproses sebagai HTML |
| Tag Bold    | Tag ditampilkan | Tulisan menjadi tebal |
| Tag Image   | Teks biasa      | Elemen gambar         |
| Risiko XSS  | Lebih rendah    | Berpotensi rentan     |

### 3.4 Mekanisme Perlindungan

Auto-Escape digunakan untuk menampilkan input pengguna dengan aman sehingga karakter HTML tidak langsung diproses oleh browser.

Raw HTML hanya digunakan untuk konten terpercaya atau konten yang telah melalui sanitasi yang sesuai.

Dalam halaman demonstrasi, Raw HTML dibatasi menggunakan iframe sandbox untuk mencegah eksekusi JavaScript.

---

## 4. SQL Injection

Pengujian dilakukan untuk memastikan input pengguna tidak dapat memanipulasi struktur query database PostgreSQL.

### 4.1 Pengujian Pencarian Normal

**Input:** Pemeriksaan

**Screenshot Hasil:**

![Pencarian Normal](./images/sql-pencarian-normal.png)

**Hasil dan Analisis:**

Sistem berhasil menampilkan empat data layanan yang sesuai dengan kata kunci pencarian.

Hal ini menunjukkan bahwa fitur pencarian dapat mengambil data dari database PostgreSQL secara normal.

Pencarian normal digunakan sebagai pembanding sebelum melakukan pengujian SQL Injection.

**Status: Berhasil.**

### 4.2 Pengujian SQL Injection

**Payload:** `' OR '1'='1`

**Screenshot Hasil:**

![SQL Injection](./images/sql-injection-hasil.png)

**Hasil dan Analisis:**

Sistem menampilkan jumlah hasil 0 dan pesan "Tidak ada data yang ditemukan".

Backend menggunakan parameterized query ($1), sehingga payload diperlakukan sebagai teks pencarian biasa, bukan sebagai bagian dari perintah SQL.

Payload tidak berhasil memanipulasi struktur query maupun menampilkan data yang tidak sesuai dengan kata kunci pencarian.

**Status: Berhasil (aman pada skenario yang diuji).**

### 4.3 Mekanisme Perlindungan

Backend menggunakan parameterized query pada PostgreSQL.

```javascript
const result = await pool.query(
  "SELECT id, nama, tarif FROM biaya WHERE nama ILIKE $1 ORDER BY id",
  [`%${keyword}%`],
);
```

Parameter `$1` digunakan untuk memisahkan nilai input pengguna dari struktur perintah SQL.

Dengan mekanisme tersebut, input pengguna diperlakukan sebagai data sehingga risiko SQL Injection dapat dikurangi.

---

## 5. Cross-Site Scripting (XSS)

Pengujian dilakukan pada chatbot Medi-Chat untuk mengetahui apakah script JavaScript yang dimasukkan pengguna dapat dijalankan oleh browser.

### 5.1 Pengujian XSS pada Chatbot

**Payload:** `<script>alert('XSS')</script>`

**Screenshot Hasil:**

![Pengujian XSS](./images/xss-hasil.png)

**Hasil dan Analisis:**

Script JavaScript yang dimasukkan pengguna ditampilkan sebagai teks biasa pada chatbot Medi-Chat.

Tidak muncul popup alert dan chatbot tetap memberikan respons secara normal.

Penggunaan `textContent` pada tampilan pesan mencegah input pengguna diproses sebagai kode HTML atau JavaScript.

**Status: Berhasil (aman pada skenario yang diuji).**

### 5.2 Mekanisme Perlindungan XSS

Aplikasi menggunakan `textContent` pada file `public/js/chat.js` untuk menampilkan pesan.

```javascript
el.textContent = teks;
```

Penggunaan `textContent` membuat pesan ditampilkan sebagai teks biasa sehingga tidak langsung diproses sebagai markup HTML atau JavaScript.

Mekanisme ini juga digunakan untuk menampilkan balasan chatbot. Namun, pengujian payload berbahaya pada balasan AI belum dilakukan secara khusus.

### 5.3 Content Security Policy (CSP)

Content Security Policy merupakan mekanisme perlindungan tambahan untuk membatasi sumber script yang dapat dijalankan oleh browser.

Pada konfigurasi server belum ditemukan penerapan CSP secara global.

Penambahan CSP dapat menjadi pengembangan keamanan tambahan untuk meningkatkan perlindungan aplikasi terhadap XSS.

---

## 6. Analisis Keseluruhan Pengujian

### 6.1 Ringkasan Hasil Pengujian

| No. | Skenario Pengujian      | Hasil                           | Status   |
| --- | ----------------------- | ------------------------------- | -------- |
| 1   | Angka sangat besar      | Input ditolak                   | Berhasil |
| 2   | Salah satu field kosong | Input ditolak                   | Berhasil |
| 3   | Tipe data salah         | Input ditolak                   | Berhasil |
| 4   | Seluruh input kosong    | Input ditolak                   | Berhasil |
| 5   | Sanitasi spasi          | Spasi tambahan dihapus          | Berhasil |
| 6   | Sanitasi HTML           | Output ditampilkan sebagai teks | Berhasil |
| 7   | HTML Bold               | Perbedaan output ditunjukkan    | Berhasil |
| 8   | HTML Image              | Eksekusi script dibatasi        | Berhasil |
| 9   | Pencarian normal        | Empat data ditemukan            | Berhasil |
| 10  | SQL Injection           | Tidak ada data ditemukan        | Berhasil |
| 11  | XSS                     | Script tidak dijalankan         | Berhasil |

### 6.2 Implementasi File Pengujian

| File                                 | Keterangan                             |
| ------------------------------------ | -------------------------------------- |
| `controllers/security.controller.js` | Mengatur logika pengujian keamanan     |
| `routes/security.routes.js`          | Mengatur endpoint pengujian            |
| `routes/index.js`                    | Mendaftarkan route pengujian keamanan  |
| `views/security.ejs`                 | Menampilkan halaman pengujian keamanan |
| `tugas/images/`                      | Menyimpan screenshot pengujian         |
| `tugas/week12-tugas.md`              | Dokumentasi hasil pengujian            |

### 6.3 Mekanisme Keamanan

Mekanisme perlindungan yang digunakan pada aplikasi Medi-Chat meliputi:

- Validasi input server-side.
- Pemeriksaan kelengkapan field wajib.
- Pemeriksaan tipe data.
- Pembatasan nilai maksimum angka.
- Sanitasi input menggunakan `trim()`.
- Auto-escaping pada template EJS.
- Parameterized query pada PostgreSQL.
- Penggunaan `textContent` pada chatbot.
- Penggunaan iframe sandbox pada demonstrasi Raw HTML.
- Pembatasan akses halaman demo keamanan untuk lingkungan lokal.

### 6.4 Evaluasi Keamanan

Berdasarkan hasil pengujian, mekanisme perlindungan bekerja sesuai tujuan pada skenario yang diuji.

Input tidak valid berhasil ditolak. Payload SQL Injection tidak berhasil memanipulasi query database dan payload XSS tidak dijalankan oleh browser.

Namun, penggunaan Raw HTML tanpa perlindungan tambahan berpotensi menyebabkan kerentanan XSS.

Sanitasi menggunakan `trim()` juga tidak menghapus markup HTML sehingga keamanan tampilan tetap memerlukan mekanisme escaping.

Penerapan CSP secara global masih dapat dikembangkan sebagai lapisan perlindungan tambahan.

### 6.5 Rekomendasi Pengembangan

Beberapa rekomendasi untuk meningkatkan keamanan aplikasi adalah:

- Mempertahankan validasi input pada backend.
- Menggunakan parameterized query pada operasi database yang menerima input pengguna.
- Menghindari penggunaan Raw HTML tanpa perlindungan.
- Menambahkan Content Security Policy (CSP).
- Memeriksa kerentanan dependency menggunakan npm audit.
- Melakukan pengujian pada endpoint CRUD asli.
- Melakukan pengujian ulang setelah perbaikan atau pengembangan aplikasi.

---

## 7. Kesimpulan

Berdasarkan 11 skenario pengujian yang didokumentasikan melalui 14 screenshot, aplikasi Medi-Chat telah menerapkan mekanisme perlindungan berupa validasi input server-side, sanitasi input, HTML escaping, parameterized query, dan perlindungan terhadap XSS pada tampilan pesan.

Validasi server-side berhasil menolak input yang tidak sesuai dengan ketentuan. Sanitasi input berhasil menghapus spasi tambahan, sedangkan HTML escaping membantu mencegah markup HTML diproses secara langsung oleh browser.

Parameterized query membantu mencegah manipulasi query database dan penggunaan textContent membantu mencegah eksekusi script pada tampilan chatbot.

Pengujian dilakukan pada lingkungan localhost menggunakan project dan database yang telah dikembangkan sebelumnya.

Secara keseluruhan, mekanisme keamanan berfungsi sesuai tujuan pada skenario yang diuji. Namun, pengujian tambahan dan evaluasi keamanan tetap diperlukan untuk meningkatkan perlindungan aplikasi secara menyeluruh.
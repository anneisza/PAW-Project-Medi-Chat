# TUGAS PRAKTIKUM WEEK 14

## INTEGRASI TELEGRAM BOT PADA APLIKASI WEB

**Project:** Medi-Chat

---

## Identitas

| Komponen | Keterangan |
| :--- | :--- |
| **Nama & NIM** | Riza Fitria Istiqomah Zaitunah (20240140111) |
| **Kelompok** | Kelompok 3 — Pengembangan Aplikasi Web (TI-501) |
| **Anggota Kelompok** | 1. Haffi Saifulloh (20240140181)<br>2. Deni Lestari (20240140004)<br>3. Erlina Shafira Indriani (20240140121)<br>4. Indrianingsih Putri (20240140125)<br>5. Danisha Novira Rausyanfikri (20240140138)<br>6. Riza Fitria Istiqomah Zaitunah (20240140111) |
| **Repository** | https://github.com/anneisza/PAW-Project-Medi-Chat.git |
| **Tanggal Pengujian** | 23 Desember 2026 |
| **Library** | `node-telegram-bot-api` 2.5.0 (long polling) |

---

## 1. Pembuatan Bot

1. Buka Telegram, cari **@BotFather** (bercentang biru), lalu tekan **Start**.
2. Kirim `/newbot`.
3. Isi nama tampilan, misalnya `Medi-Chat Admin`.
4. Isi username unik yang berakhiran `bot`, misalnya `medichat_paw_kel3_bot`.
5. BotFather memberikan **token**. Simpan di `.env`, jangan dibagikan.
6. Opsional: kirim `/setcommands`, pilih bot, lalu tempel:

```
start - Sambutan dan daftar command
help - Daftar command
jadwal - Jadwal dokter aktif
biaya - Tarif layanan
pengumuman - Pengumuman terbaru
status - Status server
id - Tampilkan Chat ID
```

> Saat mengambil screenshot, **tutupi token**. Jika token pernah terlihat, buat ulang dengan `/revoke`.

**Screenshot 1 — Pembuatan bot di BotFather**

![BotFather](./images/week14-botfather.jpg)

**Screenshot 2 — Profil bot**

![Profil bot](./images/week14-profil-bot.png)

---

## 2. Konfigurasi Environment

```env
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_admin_chat_id
```

| Variabel | Fungsi |
| :--- | :--- |
| `TELEGRAM_BOT_TOKEN` | Kunci akses bot dari BotFather. Jika kosong, bot tidak dijalankan. |
| `TELEGRAM_CHAT_ID` | ID chat admin: tujuan notifikasi dan satu-satunya chat yang boleh memakai command data. |

**Mendapatkan Chat ID:** isi token, jalankan `npm start`, kirim `/id` ke bot, salin angkanya ke `.env`, lalu restart server.

Nilai asli hanya ada di `.env`, yang tercantum di `.gitignore`. Repository hanya memuat `.env.example` berisi placeholder, dan tidak ada token di source code.

**Screenshot 3 — `.env.example`**

![Konfigurasi](./images/week14-env.png)

---

## 3. Integrasi Notifikasi

### 3.1 Alur

```
Admin (dashboard) -> Route + requireAdminAuth -> Controller -> Model -> PostgreSQL
                                                     |
                                           operasi berhasil
                                                     |
                     response web dikirim -> onSuccess -> notifyCrud()
                                                     |
                               sendAdminNotification() -> Telegram API -> Admin
```

CRUD jadwal, biaya, dan pengumuman memakai factory `utils/makeController.js`. Hook `onSuccess` dipanggil hanya jika operasi database berhasil, sehingga validasi gagal (400) atau data tidak ditemukan (404) tidak mengirim notifikasi.

| Proses | File | Isi notifikasi |
| :--- | :--- | :--- |
| Jadwal dokter | `jadwalController.js` | Dokter, layanan, ruangan, hari, jam, ketersediaan |
| Biaya layanan | `biayaController.js` | Kategori, tindakan/kelas, tarif |
| Pengumuman | `pengumumanController.js` | Judul, tanggal |
| Medi-Chat AI | `chatController.js` | Waktu saja (isi chat tidak dikirim demi privasi pasien) |

### 3.2 Penanganan kegagalan

`sendAdminNotification()` menangkap error dengan `try/catch` dan mengembalikan `false`. Controller tidak menunggu pengiriman selesai, sehingga web tetap cepat dan normal walaupun Telegram bermasalah.

**Screenshot 4 — Tambah jadwal di dashboard**

![Web tambah jadwal](./images/week14-web-jadwal-jaka.jpg)

**Screenshot 5 — Notifikasi jadwal di Telegram**

![Notifikasi jadwal](./images/week14-notif-jadwal.png)

**Screenshot 6 — Ubah biaya dan notifikasinya**

![Notifikasi biaya](./images/week14-notif-biaya.png)

**Screenshot 7 — Ubah/tambah pengumuman dan notifikasinya**

![Notifikasi pengumuman](./images/week14-notif-pengumuman.png)

**Screenshot 8 — Chat Medi-Chat AI dan notifikasinya**

![Notifikasi chat](./images/week14-notif-chat.png)

---

## 4. Bot Command dan Long Polling

### 4.1 Command

| Command | Sumber data | Respons | Akses |
| :--- | :--- | :--- | :--- |
| `/start`, `/help` | - | Sambutan dan daftar command | Admin |
| `/jadwal` | `jadwalModel.getAll()` | Jadwal selain status Libur | Admin |
| `/biaya` | `biayaModel.getAll()` | Tarif per kategori | Admin |
| `/pengumuman` | `pengumumanModel.getAll()` | 5 pengumuman terbaru | Admin |
| `/status` | proses server | Status dan uptime | Admin |
| `/id` | - | Chat ID pengirim (untuk setup) | Semua |

Chat selain `TELEGRAM_CHAT_ID` menerima pesan **Akses ditolak**, dan database tidak diakses.

### 4.2 Cara kerja Long Polling

1. Bot memanggil `getUpdates` ke server Telegram.
2. Telegram menahan request (hingga 30 detik) sampai ada pesan baru.
3. Pesan diterima, diproses handler, lalu dibalas dengan `sendMessage`.
4. Bot langsung memanggil `getUpdates` lagi.

Long polling tidak memerlukan domain publik atau HTTPS, sehingga cocok untuk pengembangan lokal (berbeda dengan webhook). Satu token hanya boleh di-polling oleh satu proses; jika lebih, Telegram membalas error **409 Conflict**. Karena itu `initBot()` hanya dipanggil dari `server.js`, menyimpan satu instance, dan tidak berjalan saat tes.

**Screenshot 9 — `/start`**

![start](./images/week14-cmd-start.png)

**Screenshot 10 — `/jadwal`**

![jadwal](./images/week14-cmd-jadwal.jpg)

**Screenshot 11 — `/biaya`**

![biaya](./images/week14-cmd-biaya.jpg)

**Screenshot 12 — `/pengumuman`**

![pengumuman](./images/week14-cmd-pengumuman.jpg)

---

## 5. Hasil Pengujian

### 5.1 Pengujian manual (bot Telegram asli)

| No | Skenario | Hasil yang diharapkan | Hasil aktual | Status |
| :-- | :--- | :--- | :--- | :--- |
| 1 | Tambah jadwal dari web | Data tersimpan, notifikasi masuk | Data dr. Jaka tersimpan dan notifikasi jadwal masuk ke Telegram | ☑ |
| 2 | Ubah biaya dari web | Data berubah, notifikasi masuk | Tarif Pemeriksaan Dokter Spesialis diubah ke 95.000, notifikasi masuk | ☑ |
| 3 | Ubah/tambah pengumuman dari web | Data tersimpan/berubah, notifikasi masuk | Pengumuman berhasil disimpan, notifikasi masuk ke Telegram | ☑ |
| 4 | Bertanya di Medi-Chat | AI menjawab, notifikasi tanpa isi chat | AI menjawab prosedur BPJS, notifikasi masuk tanpa isi pertanyaan pasien | ☑ |
| 5 | `/jadwal`, `/biaya`, `/pengumuman` oleh admin | Data sesuai database | Seluruh command menampilkan data sesuai database | ☑ |
| 6 | Command oleh akun non-admin | Akses ditolak | Pesan "Akses ditolak. Bot ini khusus admin Medi-Chat." | ☑ |
| 7 | `TELEGRAM_BOT_TOKEN` dikosongkan | Web normal, log "bot nonaktif" | Terminal mencatat `TELEGRAM_BOT_TOKEN belum diisi, bot nonaktif.` | ☑ |
| 8 | `TELEGRAM_CHAT_ID` diisi ID salah | Web normal, log gagal kirim | Belum diuji terpisah (pengujian ketahanan dilakukan via skenario 7) | ☐ |

**Screenshot 13 — Akses non-admin ditolak**

![Akses ditolak](./images/week14-non-admin.jpg)

**Screenshot 14 — Log bot nonaktif saat token dikosongkan**

![Log bot nonaktif](./images/week14-gagal-notif.png)

### 5.2 Pengujian otomatis

```bash
npm test
```

47 tes lulus (37 tes lama dan 10 tes bot), tanpa token asli.

**Screenshot 15 — Hasil `npm test`**

![npm test](./images/week14-npm-test.png)

### 5.3 Analisis

- **Fungsional:** notifikasi dikirim dari satu titik (factory CRUD), sehingga formatnya konsisten dan hanya terkirim setelah data benar-benar berubah.
- **Keamanan:** command data dibatasi ke satu chat admin, token hanya di `.env`, dan isi pertanyaan pasien tidak diteruskan ke Telegram.
- **Ketahanan:** pengiriman tidak di-`await` dan errornya ditangkap, sehingga gangguan Telegram tidak menggagalkan proses di web.
- **Keterbatasan:** notifikasi yang gagal tidak dikirim ulang; hanya satu admin (atau satu grup) yang didukung; endpoint chat publik dapat membuat notifikasi ramai; jika polling berhenti, server perlu di-restart agar command aktif kembali.

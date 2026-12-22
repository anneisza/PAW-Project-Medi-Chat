# Kontrak Integrasi: Telegram Bot Medi-Chat (Week 14)

Acuan untuk sesi AI berikutnya. Ubah dokumen ini lebih dulu sebelum mengubah perilaku bot.

## Arsitektur
| Berkas | Tanggung jawab |
|---|---|
| `bot/handles/bot.js` | `initBot()`, `sendAdminNotification(message)`, `stopBot()`, command |
| `utils/telegramNotify.js` | `formatNotification()`, `notifyAdmin()`, `notifyCrud()` |
| `utils/makeController.js` | memanggil `onSuccess(aksi, data)` setelah CRUD berhasil |
| `server.js` | satu-satunya pemanggil `initBot()` |

- Library: `node-telegram-bot-api` **v2** (`new Bot`, `bot.command`, `bot.api.sendMessage({...})`). Jangan memakai gaya v0.x (`new TelegramBot(token, {polling:true})`).
- Mode: long polling, satu instance per bot token (termasuk di laptop anggota tim lain).

## Environment
`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. Hanya di `.env`, tidak boleh di-hardcode atau di-commit.

## Otorisasi
- Admin = chat dengan ID sama persis dengan `TELEGRAM_CHAT_ID`. Jika ID itu grup, semua anggota grup dianggap admin.
- Selain admin ditolak, kecuali `/id` (hanya menampilkan ID chat pengirim).
- Pesan non-command diabaikan.

## Command
| Command | Akses | Respons |
|---|---|---|
| `/start`, `/help` | admin | sambutan dan daftar command |
| `/jadwal` | admin | `jadwalModel.getAll()`, status selain Libur |
| `/biaya` | admin | `biayaModel.getAll()`, dikelompokkan per kategori |
| `/pengumuman` | admin | `pengumumanModel.getAll()`, 5 terbaru |
| `/status` | admin | status dan uptime server |
| `/id` | semua | `Chat ID Anda: <id>` |

Data dibaca lewat model (bukan SQL di bot). Balasan panjang dipecah per 4096 karakter.
Saat database gagal: `Gagal mengambil data. Silakan coba lagi.` (detail hanya di log server).

## Event notifikasi
Dikirim hanya setelah operasi database/AI **berhasil**.

| Aktivitas | Sumber | Field | Status |
|---|---|---|---|
| Jadwal Dokter Baru Ditambahkan / Diperbarui / Dihapus | `jadwalController.js` | Dokter, Layanan, Ruangan, Hari, Jam, Ketersediaan | Berhasil disimpan / dihapus |
| Biaya Layanan Baru Ditambahkan / Diperbarui / Dihapus | `biayaController.js` | Kategori, Tindakan/Kelas, Tarif (Visite: dr. Spesialis, dr. Umum, Cito) | Berhasil disimpan / dihapus |
| Pengumuman Baru Ditambahkan / Diperbarui / Dihapus | `pengumumanController.js` | Judul, Tanggal | Berhasil disimpan / dihapus |
| Pertanyaan Baru di Medi-Chat AI | `chatController.js` | Waktu | Berhasil dijawab AI |

## Format
```
NOTIFIKASI MEDI-CHAT
Aktivitas: <aktivitas>
<Label>: <nilai>

Status: <status>
```
Teks biasa tanpa `parse_mode`. Nilai maks. 300 karakter, pesan maks. 4096.

## Aturan wajib
1. Kegagalan Telegram tidak boleh menggagalkan request web. Controller memakai `notifyAdmin()` (tidak di-`await`).
2. **Privasi:** isi pertanyaan pasien dan jawaban AI tidak dikirim ke Telegram, karena dapat memuat data kesehatan.
3. Tes tidak boleh menjalankan polling atau memanggil API Telegram asli.

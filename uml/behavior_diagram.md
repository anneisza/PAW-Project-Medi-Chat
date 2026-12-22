## ⚙️ B. Behavioral Diagrams (Diagram Perilaku)

Diagram perilaku menggambarkan interaksi dinamis, alur kerja sistem, skenario penggunaan, serta perubahan status pada aplikasi maupun proses pengujian.

### B1. Use Case Diagram
- **File Referensi:** [`../Diagram/Behavior/Usecase.png`](../Diagram/Behavior/Usecase.png)
- ![Use Case Diagram](../Diagram/Behavior/Usecase.png)
- **Deskripsi:** Mengidentifikasi aktor yang terlibat dalam sistem—yaitu **Pemilik UMKM**, **Mahasiswa (Penguji)**, dan **Layanan AI**—beserta fungsionalitas utama yang dapat diakses atau dijalankan oleh masing-masing aktor.

### B2. Activity Diagram
- **File Referensi:** [`../Diagram/activity/ACTIVITYDIAGRAM.fix.png`](../Diagram/activity/ACTIVITYDIAGRAM.fix.png)
- ![Activity Diagram](../Diagram/activity/ACTIVITYDIAGRAM.fix.png)


- **Deskripsi:** Memvisualisasikan alur proses endpoint `POST /api/ai/generate-konten`, dimulai dari tahap validasi klien hingga pengiriman respons, termasuk penanganan cabang status HTTP `400` (Bad Request), `404` (Not Found), dan `500` (Internal Server Error).

### B3. Sequence Diagram (Aplikasi)
- File Referensi: `../Diagram/Behavior/Sequence diagram (aplikasi).png`
-
-
- <img width="8192" height="4626" alt="Sequence diagram (aplikasi)" src="https://github.com/user-attachments/assets/2e116e10-8986-448f-8c0b-50a5552cfcd9" />

- !Sequence Diagram Aplikasi
- Deskripsi: Menggambarkan urutan pertukaran pesan (*message passing*) secara kronologis antar objek saat Pemilik UMKM melakukan permintaan pembuatan konten promosi.

### B4. Sequence Diagram (Pengujian Keamanan)
- File Referensi: `../Diagram/Behavior/Sequence diagram (pengujian keamanan).png`
- !Sequence Diagram Pengujian Keamanan

<img width="8192" height="3672" alt="Sequence diagram (pengujian keamanan)" src="https://github.com/user-attachments/assets/8e41f05c-a600-4c89-a8dd-e17d449cd01e" />

- Deskripsi: Menggambarkan urutan interaksi saat Mahasiswa melakukan pengujian keamanan chatbot menggunakan payload Cross-Site Scripting (XSS). Proses dimulai dari pengiriman pesan melalui browser, diteruskan ke chat.js, server Express, dan chatController, kemudian sistem memproses pesan serta mengembalikan respons yang ditampilkan sebagai teks biasa sehingga script tidak dieksekusi.
### B5. State Diagram


- **File Referensi:** `../Diagram/state diagram/`
  - [`pesan chat.png`](../Diagram/state%20diagram/pesan%20chat.png)
  - [`sesi admin.png`](../Diagram/state%20diagram/sesi%20admin.png)
  - [`status jadwal.png`](../Diagram/state%20diagram/status%20jadwal.png)
- ![Pesan Chat](../Diagram/state%20diagram/pesan%20chat.png)
- ![Sesi Admin](../Diagram/state%20diagram/sesi%20admin.png)
- ![Status Jadwal](../Diagram/state%20diagram/status%20jadwal.png)
- **Deskripsi:** Memodelkan perpindahan status (*state transitions*) antarmuka selama siklus pengujian berlangsung, mulai dari tahap validasi klien, proses pengiriman permintaan, hingga penerimaan dan evaluasi respons.

---

## 📝 Catatan Teknis

- **Penamaan Entitas:** Seluruh nama kelas, metode, dan fungsi di dalam diagram merujuk langsung pada implementasi kode sumber aktual di dalam folder `src/`.
- **Sintaks Mermaid:** Untuk diagram Use Case dan Component, representasi menggunakan sintaks `flowchart` karena Mermaid belum menyediakan tipe diagram bawaan khusus untuk kedua jenis tersebut.
- **Konteks State Diagram (B5):** Diagram status yang disertakan secara spesifik menggambarkan alur siklus pengujian (*test flow*), bukan alur penggunaan aplikasi secara umum.

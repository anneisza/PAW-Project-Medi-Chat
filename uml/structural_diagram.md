## 🏗️ A. Structural Diagrams (Diagram Struktural)

Diagram struktural menggambarkan arsitektur statis, komponen perangkat lunak, pembagian modul, serta lingkungan deployment dari sistem.

### A1. Class Diagram
- **File Referensi:** [`../Diagram/Structural/Class Diagram.png`](../Diagram/Structural/Class%20Diagram.png)
- ![Class Diagram](../Diagram/Structural/Class%20Diagram.png)
- **Deskripsi:** Memodelkan struktur kelas aplikasi utama, validator pada sisi klien, implementasi database tiruan (*mock database*), serta helper pengujian beserta relasi antar kelasnya.

### A2. Component Diagram
- **File Referensi:** [`../Diagram/Structural/Component Diagram.png`](../Diagram/Structural/Component%20Diagram.png)
- ![Component Diagram](../Diagram/Structural/Component%20Diagram.png)
- **Deskripsi:** Menggambarkan arsitektur komponen tingkat tinggi dan interaksi antara Browser, server Express, database MySQL, layanan AI eksternal, serta lapisan pengujian (*testing layer*).

### A3. Package Diagram
- **File Referensi:** [`../Diagram/Structural/Package Diagram.png`](../Diagram/Structural/Package%20Diagram.png)
- ![Package Diagram](../Diagram/Structural/Package%20Diagram.png)
- **Deskripsi:** Menjelaskan pengorganisasian direktori `src/` dan ketergantungan (*dependencies*) antarmodul, termasuk integrasinya dengan direktori `tests/`, `scripts/`, dan `public/js/`.

### A4. Deployment Diagram
- **File Referensi:** [`../Diagram/Structural/Deployment Diagram.png`](../Diagram/Structural/Deployment%20Diagram.png)
- ![Deployment Diagram](../Diagram/Structural/Deployment%20Diagram.png)
- **Deskripsi:** Memetakan infrastruktur dan node fisik maupun virtual tempat setiap komponen sistem berjalan, mencakup lingkungan browser pengguna, server runtime Node.js, server database MySQL, layanan AI, dan lingkungan eksekusi pengujian.
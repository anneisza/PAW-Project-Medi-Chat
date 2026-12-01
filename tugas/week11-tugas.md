# PPAW Week 11 — Unit Testing, Integration Testing, dan Code Coverage

**Project:** Medi-Chat (Website Informasi Layanan Puskesmas + Chatbot AI + Panel Admin)  
**Test Runner & Tools:** Vitest, Supertest, `@vitest/coverage-v8`

## 1. Hasil Unit Testing
Pengujian unit dilakukan secara terisolasi untuk menguji kondisi normal maupun kondisi kesalahan pada:
- **Utils:** `validate.js` dan `response.js`
- **Middlewares:** `auth.js` (`requireAdmin`) dan `validateChatInput.js`
- **Services:** `geminiService.js` (dengan mock Gemini SDK dan model)
- **Controllers:** `chatController.js`

**Hasil:** 5 test files passed, 26 tests passed.

![Unit Testing](./images/unit-test.png)

## 2. Hasil Integration Testing
Pengujian integrasi dilakukan menggunakan Supertest untuk memverifikasi alur penuh antarbagian aplikasi (route, middleware, controller, service/model, dan session) pada 3 fitur utama, mencakup skenario sukses maupun penanganan error (`400`, `401`, `404`, `429`, `503`):
- Autentikasi Admin (`/api/admin/login`, `/api/admin/me`, `/api/admin/logout`)
- CRUD Data Jadwal Layanan (`/api/jadwal`)
- Fitur ChatBot AI (`/api/chat`)

**Hasil:** 3 test files passed, 11 tests passed.

![Integration Testing](./images/integration-test.png)

## 3. Hasil Code Coverage
Pengukuran coverage dijalankan menggunakan `npx vitest run --coverage` pada seluruh 8 test files (37 tests passed) dengan hasil:
- **Statements:** 79.59%
- **Branches:** 69.64%
- **Functions:** 64.28%
- **Lines:** 81.37%

![Code Coverage - Bagian 1](./images/coverage.png)

![Code Coverage - Bagian 2](./images/coverage-2.png)
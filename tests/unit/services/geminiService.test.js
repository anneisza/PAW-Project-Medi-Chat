import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

const mockGenerateContent = vi.fn();
const mockGetGenerativeModel = vi.fn(() => ({
  generateContent: mockGenerateContent,
}));

// Pasang mock config/gemini ke require.cache sebelum geminiService di-load
const geminiConfigPath = require.resolve('../../../config/gemini');
require.cache[geminiConfigPath] = {
  id: geminiConfigPath,
  filename: geminiConfigPath,
  loaded: true,
  exports: {
    genAI: { getGenerativeModel: mockGetGenerativeModel },
    GEMINI_MODEL: 'gemini-test',
    GEMINI_TIMEOUT_MS: 5000,
  },
};

const geminiServicePath = require.resolve('../../../services/geminiService');
delete require.cache[geminiServicePath];

const { askGemini } = require('../../../services/geminiService');
const jadwalModel = require('../../../models/jadwalModel');
const biayaModel = require('../../../models/biayaModel');
const pengumumanModel = require('../../../models/pengumumanModel');
const kat = require('../../../utils/kategori');

describe('services/geminiService - askGemini', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetGenerativeModel.mockReturnValue({
      generateContent: mockGenerateContent,
    });
    vi.spyOn(jadwalModel, 'getAll').mockResolvedValue([
      {
        layanan: 'Poli Umum',
        dokter: 'dr. Andi',
        ruangan: 'Ruang 1',
        hari: 'Senin',
        jam: '08:00-12:00',
        status: 'Tersedia',
      },
    ]);
    vi.spyOn(biayaModel, 'getAll').mockResolvedValue([
      { kategori: 'Poli Umum', nama: 'Pemeriksaan Umum', tarif: 15000 },
      { kategori: kat.VISITE, nama: 'Visite Rawat Inap', tarif: 50000, umum: 30000, cito: 75000 },
    ]);
    vi.spyOn(pengumumanModel, 'getAll').mockResolvedValue([
      { judul: 'Jadwal Vaksin', tanggal: '2026-12-01', isi: 'Buka pukul 08.00 WIB' },
    ]);
  });

  it('mengembalikan teks jawaban Gemini pada kondisi normal', async () => {
    mockGenerateContent.mockResolvedValue({
      response: {
        candidates: [{ finishReason: 'STOP' }],
        text: () => '  Poli Umum buka hari Senin pukul 08:00-12:00.  ',
      },
    });

    const jawaban = await askGemini('Jam buka poli umum?');

    expect(jawaban).toBe('Poli Umum buka hari Senin pukul 08:00-12:00.');
    expect(mockGetGenerativeModel).toHaveBeenCalledTimes(1);
    expect(mockGenerateContent).toHaveBeenCalledWith(
      '<pesan_pengguna>\nJam buka poli umum?\n</pesan_pengguna>'
    );
  });

  it('tetap berjalan meski pengambilan data dari database gagal', async () => {
    jadwalModel.getAll.mockRejectedValue(new Error('DB down'));
    biayaModel.getAll.mockResolvedValue([]);
    pengumumanModel.getAll.mockResolvedValue([]);
    mockGenerateContent.mockResolvedValue({
      response: {
        candidates: [{ finishReason: 'STOP' }],
        text: () => 'Silakan hubungi loket Puskesmas.',
      },
    });

    const jawaban = await askGemini('Info jadwal');

    expect(jawaban).toBe('Silakan hubungi loket Puskesmas.');
  });

  it('melempar error INVALID_INPUT (400) jika pesan kosong atau melebihi 500 karakter', async () => {
    await expect(askGemini('   ')).rejects.toMatchObject({
      code: 'INVALID_INPUT',
      status: 400,
    });

    await expect(askGemini('x'.repeat(501))).rejects.toMatchObject({
      code: 'INVALID_INPUT',
      status: 400,
    });
  });

  it('memetakan error API Gemini (429 QUOTA, 401 AUTH, Timeout, dan 503 UNAVAILABLE)', async () => {
    mockGenerateContent.mockRejectedValueOnce({ status: 429, message: 'Rate limit' });
    await expect(askGemini('Tes kuota')).rejects.toMatchObject({ code: 'QUOTA', status: 429 });

    mockGenerateContent.mockRejectedValueOnce({ status: 401, message: 'Invalid API key' });
    await expect(askGemini('Tes auth')).rejects.toMatchObject({ code: 'AUTH', status: 502 });

    mockGenerateContent.mockRejectedValueOnce({ name: 'AbortError', message: 'aborted' });
    await expect(askGemini('Tes timeout')).rejects.toMatchObject({ code: 'TIMEOUT', status: 504 });

    mockGenerateContent.mockRejectedValueOnce(new Error('Network error'));
    await expect(askGemini('Tes error')).rejects.toMatchObject({ code: 'UNAVAILABLE', status: 503 });
  });

  it('melempar error BLOCKED (422) jika diblokir keamanan dan EMPTY (502) jika jawaban kosong', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: { promptFeedback: { blockReason: 'SAFETY' } },
    });
    await expect(askGemini('Tes blokir')).rejects.toMatchObject({ code: 'BLOCKED', status: 422 });

    mockGenerateContent.mockResolvedValueOnce({
      response: {
        candidates: [{ finishReason: 'STOP' }],
        text: () => '   ',
      },
    });
    await expect(askGemini('Tes kosong')).rejects.toMatchObject({ code: 'EMPTY', status: 502 });
  });
});
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const mockAskGemini = vi.fn();

// Mock geminiService lewat require.cache sebelum chatController di-load
const geminiServicePath = require.resolve('../../../services/geminiService');
require.cache[geminiServicePath] = {
  id: geminiServicePath,
  filename: geminiServicePath,
  loaded: true,
  exports: { askGemini: mockAskGemini },
};

const chatControllerPath = require.resolve('../../../controllers/chatController');
delete require.cache[chatControllerPath];

const { chat } = require('../../../controllers/chatController');

function createMockRes() {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { status, json };
}

describe('controllers/chatController - chat', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('mengembalikan 200 dengan data reply saat askGemini berhasil', async () => {
    mockAskGemini.mockResolvedValue('Poli Umum buka pukul 08.00 WIB.');
    const req = { body: { message: 'Jam buka poli umum?' } };
    const res = createMockRes();

    await chat(req, res);

    expect(mockAskGemini).toHaveBeenCalledWith('Jam buka poli umum?');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Berhasil',
      data: { reply: 'Poli Umum buka pukul 08.00 WIB.' },
    });
  });

  it('meneruskan status dan pesan error yang dikenali dari geminiService', async () => {
    const err = new Error('Layanan AI sedang sibuk atau kuota habis.');
    err.code = 'QUOTA';
    err.status = 429;
    mockAskGemini.mockRejectedValue(err);

    const req = { body: { message: 'Halo' } };
    const res = createMockRes();

    await chat(req, res);

    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Layanan AI sedang sibuk atau kuota habis.',
      data: null,
    });
  });

  it('mengembalikan 502 dengan pesan generik jika error tidak dikenali dan menyensor API key di log', async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = 'RAHASIA_KEY_123';

    mockAskGemini.mockRejectedValue(new Error('Gagal konek dengan key RAHASIA_KEY_123'));
    const req = { body: { message: 'Tes error' } };
    const res = createMockRes();

    await chat(req, res);

    expect(res.status).toHaveBeenCalledWith(502);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Maaf, layanan chatbot sedang tidak tersedia. Silakan coba lagi beberapa saat lagi.',
      data: null,
    });
    expect(console.error).toHaveBeenCalledWith(
      '[chatController] Gagal memproses chat:',
      '',
      'Gagal konek dengan key [DISEMBUNYIKAN]'
    );

    process.env.GEMINI_API_KEY = originalKey;
  });
});
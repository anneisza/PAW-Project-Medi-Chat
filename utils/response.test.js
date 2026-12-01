
import { describe, it, expect, vi } from 'vitest';
import sendResponse from '../../../utils/response.js';

function createMockRes() {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { status, json };
}

describe('utils/response - sendResponse', () => {
  it('menggunakan nilai default (200, success: true) jika opsi tidak diberikan', () => {
    const res = createMockRes();

    sendResponse(res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: '',
      data: null,
    });
  });

  it('mengirim status dan payload kustom untuk response sukses', () => {
    const res = createMockRes();

    sendResponse(res, {
      code: 201,
      success: true,
      message: 'Jadwal berhasil ditambahkan',
      data: { id: 1, layanan: 'Poli Umum' },
    });

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Jadwal berhasil ditambahkan',
      data: { id: 1, layanan: 'Poli Umum' },
    });
  });

  it('mengirim format error dengan status code yang sesuai', () => {
    const res = createMockRes();

    sendResponse(res, {
      code: 400,
      success: false,
      message: 'Data tidak valid',
    });

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Data tidak valid',
      data: null,
    });
  });
});


import { describe, it, expect } from 'vitest';
import validate from '../../../utils/validate.js';

describe('utils/validate', () => {
  it('memvalidasi data valid untuk semua tipe field dan melakukan trim teks', () => {
    const fields = [
      { key: 'nama', label: 'Nama Layanan', max: 50 },
      { key: 'biaya', label: 'Biaya', type: 'int' },
      { key: 'hari', label: 'Hari', type: 'enum', options: ['Senin', 'Selasa'] },
      { key: 'tanggal', label: 'Tanggal', type: 'date' },
    ];

    const body = {
      nama: ' Poli Umum ',
      biaya: '15800',
      hari: 'Senin',
      tanggal: '2026-12-01',
    };

    const result = validate(body, fields);

    expect(result.errors).toEqual([]);
    expect(result.data).toEqual({
      nama: 'Poli Umum',
      biaya: 15800,
      hari: 'Senin',
      tanggal: '2026-12-01',
    });
  });

  it('menangani body null/bukan object dan field wajib kosong', () => {
    const fields = [
      { key: 'judul', label: 'Judul' },
      { key: 'catatan', label: 'Catatan', required: false },
      { key: 'status', label: 'Status', default: 'aktif' },
    ];

    const result = validate(null, fields);

    expect(result.errors).toEqual(['Judul wajib diisi']);
    expect(result.data).toEqual({
      judul: null,
      catatan: null,
      status: 'aktif',
    });
  });

  it('mengembalikan error jika tipe int tidak valid (negatif, desimal, boolean, atau terlalu besar)', () => {
    const fields = [
      { key: 'a', label: 'Biaya A', type: 'int' },
      { key: 'b', label: 'Biaya B', type: 'int' },
      { key: 'c', label: 'Biaya C', type: 'int' },
      { key: 'd', label: 'Biaya D', type: 'int' },
    ];

    const result = validate(
      { a: -100, b: 12.5, c: true, d: 2000000001 },
      fields
    );

    expect(result.errors).toEqual([
      'Biaya A harus bilangan bulat 0 atau lebih',
      'Biaya B harus bilangan bulat 0 atau lebih',
      'Biaya C harus bilangan bulat 0 atau lebih',
      'Biaya D harus bilangan bulat 0 atau lebih',
    ]);
  });

  it('mengembalikan error jika nilai enum tidak ada dalam options', () => {
    const fields = [
      { key: 'hari', label: 'Hari', type: 'enum', options: ['Senin', 'Selasa'] },
    ];

    const result = validate({ hari: 'Minggu' }, fields);

    expect(result.errors).toEqual(['Hari tidak valid']);
  });

  it('mengembalikan error jika format atau nilai date tidak valid', () => {
    const fields = [
      { key: 'tgl1', label: 'Tanggal 1', type: 'date' },
      { key: 'tgl2', label: 'Tanggal 2', type: 'date' },
      { key: 'tgl3', label: 'Tanggal 3', type: 'date' },
    ];

    const result = validate(
      { tgl1: '01-12-2026', tgl2: '2026-99-99', tgl3: 20261201 },
      fields
    );

    expect(result.errors).toEqual([
      'Tanggal 1 harus berformat YYYY-MM-DD',
      'Tanggal 2 harus berformat YYYY-MM-DD',
      'Tanggal 3 harus berformat YYYY-MM-DD',
    ]);
  });

  it('mengembalikan error jika teks bukan string, melebihi max karakter, atau gagal custom check', () => {
    const fields = [
      { key: 'nama', label: 'Nama' },
      { key: 'kode', label: 'Kode', max: 5 },
      {
        key: 'jam',
        label: 'Jam',
        check: (v) => (v.includes(':') ? null : 'Format jam harus HH:MM'),
      },
      {
        key: 'jamValid',
        label: 'Jam Valid',
        check: (v) => (v.includes(':') ? null : 'Format jam harus HH:MM'),
      },
    ];

    const result = validate(
      { nama: 12345, kode: 'ABCDEF', jam: '0800', jamValid: '08:00' },
      fields
    );

    expect(result.errors).toEqual([
      'Nama harus berupa teks',
      'Kode maksimal 5 karakter',
      'Format jam harus HH:MM',
    ]);

    expect(result.data.jamValid).toBe('08:00');
  });
});

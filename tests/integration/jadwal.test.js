import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'module';
import request from 'supertest';
import {
  validAdminCredentials,
  adminDbRecord,
  validJadwalPayload,
} from '../fixtures/users.js';

const require = createRequire(import.meta.url);
const app = require('../../server');
const adminModel = require('../../models/adminModel');
const jadwalModel = require('../../models/jadwalModel');

describe('Integration: CRUD Jadwal (/api/jadwal)', () => {
  beforeEach(() => {
    vi.spyOn(adminModel, 'getByUsername').mockResolvedValue(adminDbRecord);
    vi.spyOn(jadwalModel, 'getAll').mockResolvedValue([
      { id: 1, ...validJadwalPayload },
    ]);
    vi.spyOn(jadwalModel, 'getById').mockImplementation(async (id) =>
      Number(id) === 1 ? { id: 1, ...validJadwalPayload } : null
    );
    vi.spyOn(jadwalModel, 'create').mockImplementation(async (data) => ({
      id: 2,
      ...data,
    }));
    vi.spyOn(jadwalModel, 'update').mockImplementation(async (id, data) =>
      Number(id) === 1 ? { id: 1, ...data } : null
    );
    vi.spyOn(jadwalModel, 'remove').mockImplementation(async (id) =>
      Number(id) === 1 ? { id: 1, ...validJadwalPayload } : null
    );
  });

  it('GET /api/jadwal mengembalikan daftar jadwal (publik)', async () => {
    const res = await request(app).get('/api/jadwal');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].layanan).toBe('Poli Umum');
  });

  it('GET /api/jadwal/:id menangani data ditemukan, ID tidak valid (400), dan tidak ditemukan (404)', async () => {
    const found = await request(app).get('/api/jadwal/1');
    expect(found.status).toBe(200);
    expect(found.body.data.id).toBe(1);

    const invalidId = await request(app).get('/api/jadwal/abc');
    expect(invalidId.status).toBe(400);
    expect(invalidId.body.message).toBe('ID tidak valid');

    const notFound = await request(app).get('/api/jadwal/999');
    expect(notFound.status).toBe(404);
    expect(notFound.body.message).toBe('Data jadwal tidak ditemukan');
  });

  it('menolak POST /api/jadwal dengan 401 jika belum login admin', async () => {
    const res = await request(app)
      .post('/api/jadwal')
      .send(validJadwalPayload);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('admin yang sudah login dapat create (201), update (200), dan delete (200) jadwal', async () => {
    const agent = request.agent(app);
    await agent.post('/api/admin/login').send(validAdminCredentials);

    const createRes = await agent
      .post('/api/jadwal')
      .send(validJadwalPayload);
    expect(createRes.status).toBe(201);
    expect(createRes.body.message).toBe('Data jadwal berhasil ditambahkan');
    expect(createRes.body.data.id).toBe(2);

    const updateRes = await agent
      .put('/api/jadwal/1')
      .send({ ...validJadwalPayload, status: 'Penuh' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.status).toBe('Penuh');

    const deleteRes = await agent.delete('/api/jadwal/1');
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.message).toBe('Data jadwal berhasil dihapus');
  });

  it('mengembalikan 400 jika format jam jadwal tidak valid saat create', async () => {
    const agent = request.agent(app);
    await agent.post('/api/admin/login').send(validAdminCredentials);

    const res = await agent
      .post('/api/jadwal')
      .send({ ...validJadwalPayload, jam: '14.00 - 08.00' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Jam mulai harus lebih awal dari jam selesai');
  });
});
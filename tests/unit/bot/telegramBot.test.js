import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { initBot, sendAdminNotification, stopBot } = require('../../../bot/handles/bot');
const { formatNotification } = require('../../../utils/telegramNotify');
const makeController = require('../../../utils/makeController');
const jadwalModel = require('../../../models/jadwalModel');
const biayaModel = require('../../../models/biayaModel');
const pengumumanModel = require('../../../models/pengumumanModel');

let commands;
const sendMessage = vi.fn();
const startPolling = vi.fn();

class FakeBot {
  api = { sendMessage };
  command(names, handler) { [].concat(names).forEach((n) => { commands[n] = handler; }); }
  catch() {}
  startPolling() { return startPolling(); }
  stop() {}
}

const ctx = (id, reply) => ({ message: { chat: { id } }, reply });

describe('bot Telegram', () => {
  beforeEach(() => {
    commands = {};
    sendMessage.mockReset().mockResolvedValue({});
    startPolling.mockReset().mockResolvedValue();
    vi.stubEnv('TELEGRAM_BOT_TOKEN', 'token-palsu');
    vi.stubEnv('TELEGRAM_CHAT_ID', '111');
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    stopBot();
    vi.unstubAllEnvs();
  });

  it('nonaktif tanpa token', async () => {
    vi.stubEnv('TELEGRAM_BOT_TOKEN', '');
    expect(initBot({ BotClass: FakeBot })).toBeNull();
    expect(await sendAdminNotification('x')).toBe(false);
    expect(startPolling).not.toHaveBeenCalled();
  });

  it('hanya menjalankan satu polling', () => {
    expect(initBot({ BotClass: FakeBot })).toBe(initBot({ BotClass: FakeBot }));
    expect(startPolling).toHaveBeenCalledTimes(1);
  });

  it('mengirim ke admin dan tidak melempar saat Telegram gagal', async () => {
    initBot({ BotClass: FakeBot });
    expect(await sendAdminNotification('halo')).toBe(true);
    expect(sendMessage).toHaveBeenCalledWith({ chat_id: '111', text: 'halo' });
    sendMessage.mockRejectedValue(new Error('down'));
    expect(await sendAdminNotification('halo')).toBe(false);
  });

  it('menolak command admin dari chat lain', async () => {
    initBot({ BotClass: FakeBot });
    const reply = vi.fn();
    await commands.status(ctx(999, reply));
    expect(reply.mock.calls[0][0].text).toMatch(/Akses ditolak/);
  });

  it('akses ditolak untuk semua command data tanpa menyentuh database', async () => {
    initBot({ BotClass: FakeBot });
    const spies = [jadwalModel, biayaModel, pengumumanModel].map((m) => vi.spyOn(m, 'getAll'));
    for (const name of ['start', 'jadwal', 'biaya', 'pengumuman']) {
      const reply = vi.fn();
      await commands[name](ctx(999, reply));
      expect(reply.mock.calls[0][0].text).toMatch(/Akses ditolak/);
    }
    spies.forEach((s) => expect(s).not.toHaveBeenCalled());
  });

  it('/jadwal menampilkan jadwal aktif saja', async () => {
    initBot({ BotClass: FakeBot });
    vi.spyOn(jadwalModel, 'getAll').mockResolvedValue([
      { dokter: 'dr. Aktif', status: 'Tersedia' },
      { dokter: 'dr. Cuti', status: 'Libur' },
    ]);
    const reply = vi.fn();
    await commands.jadwal(ctx(111, reply));
    expect(reply.mock.calls[0][0].text).toContain('dr. Aktif');
    expect(reply.mock.calls[0][0].text).not.toContain('dr. Cuti');
  });

  it('/pengumuman dibatasi 5 dan pesan panjang dipecah', async () => {
    initBot({ BotClass: FakeBot });
    vi.spyOn(pengumumanModel, 'getAll').mockResolvedValue(
      Array.from({ length: 7 }, (_, i) => ({ judul: `Info ${i}`, tanggal: '2026-12-22', isi: 'x'.repeat(1000) }))
    );
    const reply = vi.fn();
    await commands.pengumuman(ctx(111, reply));
    const texts = reply.mock.calls.map((c) => c[0].text);
    expect(texts.length).toBeGreaterThan(1);
    texts.forEach((t) => expect(t.length).toBeLessThanOrEqual(4096));
    expect(texts.join('')).toContain('Info 4');
    expect(texts.join('')).not.toContain('Info 5');
  });

  it('membalas pesan aman saat database gagal', async () => {
    initBot({ BotClass: FakeBot });
    vi.spyOn(biayaModel, 'getAll').mockRejectedValue(new Error('password salah'));
    const reply = vi.fn();
    await commands.biaya(ctx(111, reply));
    expect(reply.mock.calls[0][0].text).toBe('Gagal mengambil data. Silakan coba lagi.');
  });

  it('memformat pesan dan melewati field kosong', () => {
    expect(formatNotification('Tes', { Dokter: 'dr. Budi', Jam: '' })).toBe(
      'NOTIFIKASI MEDI-CHAT\nAktivitas: Tes\nDokter: dr. Budi\n\nStatus: Berhasil disimpan'
    );
  });

  it('hook CRUD: tidak dipanggil saat gagal, error hook tidak mengganggu response', async () => {
    const onSuccess = vi.fn(() => { throw new Error('hook rusak'); });
    const model = { create: vi.fn().mockResolvedValue({ id: 1 }) };
    const c = makeController({ model, label: 'tes', fields: [{ key: 'a', label: 'A', type: 'text' }], onSuccess });
    const res = { status: vi.fn(() => res), json: vi.fn() };
    const next = vi.fn();

    await c.create({ body: {} }, res, next);
    expect(onSuccess).not.toHaveBeenCalled();

    await c.create({ body: { a: 'x' } }, res, next);
    expect(onSuccess).toHaveBeenCalledWith('create', { id: 1 });
    expect(res.status).toHaveBeenLastCalledWith(201);
    expect(next).not.toHaveBeenCalled();
  });
});
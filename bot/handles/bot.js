'use strict';

// Week 14 - Bot Telegram Medi-Chat (node-telegram-bot-api v2, long polling).
// Kontrak perilaku: contract/telegram-bot-contract.md
const { Bot } = require('node-telegram-bot-api');
const jadwalModel = require('../../services/jadwalService');
const biayaModel = require('../../services/biayaService');
const pengumumanModel = require('../../services/pengumumanService');
const { formatRupiah } = require('../../utils/format');
const { VISITE } = require('../../utils/kategori');

let bot = null; // satu instance per proses

const MAX_PESAN = 4096; // batas panjang pesan Telegram
const MAX_PENGUMUMAN = 5;

const HELP_TEXT = [
  'Selamat datang di Bot Admin Medi-Chat.',
  '',
  '/start - pesan sambutan dan daftar command',
  '/help - daftar command',
  '/jadwal - jadwal dokter aktif',
  '/biaya - tarif layanan',
  '/pengumuman - pengumuman terbaru',
  '/status - cek status server',
  '/id - tampilkan Chat ID Anda',
].join('\n');

// Dibaca saat dipakai, supaya tidak tergantung urutan dotenv
const adminChatId = () => {
  const id = (process.env.TELEGRAM_CHAT_ID || '').trim();
  return id === 'your_admin_chat_id' ? '' : id;
};

function isAdmin(ctx) {
  const chatId = ctx.message?.chat?.id;
  return adminChatId() !== '' && String(chatId) === adminChatId();
}

const reply = (ctx, text) => ctx.reply({ text });

function adminOnly(handler) {
  return (ctx) => (isAdmin(ctx) ? handler(ctx) : reply(ctx, 'Akses ditolak. Bot ini khusus admin Medi-Chat.'));
}

/** Gabungkan blok teks menjadi beberapa pesan yang tidak melebihi batas Telegram. */
function splitMessage(blocks) {
  const messages = [];
  let current = '';
  for (const block of blocks) {
    const next = current ? `${current}\n\n${block}` : block;
    if (next.length > MAX_PESAN && current) {
      messages.push(current);
      current = block.slice(0, MAX_PESAN);
    } else {
      current = next.slice(0, MAX_PESAN);
    }
  }
  if (current) messages.push(current);
  return messages;
}

// "Aktif" = tidak Libur; status Penuh tetap tampil beserta keterangannya
async function jadwalBlocks() {
  const aktif = (await jadwalModel.getAll()).filter((j) => j.status !== 'Libur');
  if (!aktif.length) return ['Belum ada jadwal dokter aktif.'];
  return ['JADWAL DOKTER AKTIF', ...aktif.map((j) => [
    j.dokter,
    `Layanan: ${j.layanan}`,
    `Ruangan: ${j.ruangan}`,
    `Hari: ${j.hari}`,
    `Jam: ${j.jam}`,
    `Status: ${j.status}`,
  ].join('\n'))];
}

async function biayaBlocks() {
  const rows = await biayaModel.getAll();
  if (!rows.length) return ['Belum ada data tarif layanan.'];

  const blocks = ['TARIF LAYANAN'];
  let kategori;
  for (const r of rows) { // model sudah mengurutkan per kategori
    if (r.kategori !== kategori) {
      kategori = r.kategori;
      blocks.push(`== ${kategori} ==`);
    }
    blocks.push(r.kategori === VISITE
      ? [
        r.nama,
        `- dr. Spesialis: ${formatRupiah(r.tarif)}`,
        `- dr. Umum: ${formatRupiah(r.umum)}`,
        `- Cito/Libur: ${formatRupiah(r.cito)}`,
      ].join('\n')
      : `${r.nama}: ${formatRupiah(r.tarif)}`);
  }
  return blocks;
}

async function pengumumanBlocks() {
  const rows = (await pengumumanModel.getAll()).slice(0, MAX_PENGUMUMAN); // urut terbaru
  if (!rows.length) return ['Belum ada pengumuman.'];
  return ['PENGUMUMAN TERBARU', ...rows.map((p) => `${p.judul} (${p.tanggal})\n${p.isi}`)];
}

/** Handler command data: ambil dari model, kirim, dan tangani error database. */
function dataCommand(buildBlocks) {
  return async (ctx) => {
    let messages;
    try {
      messages = splitMessage(await buildBlocks());
    } catch (err) {
      console.error('[telegram] gagal mengambil data:', err.message);
      return reply(ctx, 'Gagal mengambil data. Silakan coba lagi.');
    }
    for (const text of messages) await reply(ctx, text);
  };
}

function registerCommands(instance) {
  // /id sengaja terbuka: dipakai saat setup untuk mengisi TELEGRAM_CHAT_ID
  instance.command('id', (ctx) => reply(ctx, `Chat ID Anda: ${ctx.message.chat.id}`));
  instance.command(['start', 'help'], adminOnly((ctx) => reply(ctx, HELP_TEXT)));
  instance.command('jadwal', adminOnly(dataCommand(jadwalBlocks)));
  instance.command('biaya', adminOnly(dataCommand(biayaBlocks)));
  instance.command('pengumuman', adminOnly(dataCommand(pengumumanBlocks)));
  instance.command('status', adminOnly((ctx) =>
    reply(ctx, `Server Medi-Chat aktif.\nUptime: ${Math.floor(process.uptime() / 60)} menit`)
  ));
  instance.catch((err) => console.error('[telegram] handler gagal:', err.message));
}

/** Panggil HANYA dari server.js. Tanpa token, bot tidak dijalankan. */
function initBot({ BotClass = Bot } = {}) {
  if (bot) return bot;

  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!token || token === 'your_bot_token') {
    console.log('[telegram] TELEGRAM_BOT_TOKEN belum diisi, bot nonaktif.');
    return null;
  }

  try {
    const instance = new BotClass(token);
    registerCommands(instance);
    bot = instance;

    // Tidak di-await: promise ini baru selesai saat polling berhenti
    Promise.resolve(instance.startPolling()).catch((err) => {
      console.error('[telegram] polling berhenti:', err.message);
      console.error('[telegram] cek token/koneksi, pastikan tidak ada instance lain, lalu restart server.');
    });

    if (!adminChatId()) {
      console.warn('[telegram] TELEGRAM_CHAT_ID kosong, notifikasi nonaktif. Kirim /id ke bot.');
    }
    console.log('[telegram] bot aktif (long polling).');
  } catch (err) {
    console.error('[telegram] gagal inisialisasi:', err.message);
    bot = null;
  }
  return bot;
}

/** Tidak pernah melempar error. Mengembalikan true jika terkirim. */
async function sendAdminNotification(message) {
  if (!bot || !adminChatId()) return false;
  try {
    await bot.api.sendMessage({ chat_id: adminChatId(), text: String(message).slice(0, 4096) });
    return true;
  } catch (err) {
    console.error('[telegram] gagal kirim notifikasi:', err.message);
    return false;
  }
}

function stopBot() {
  if (!bot) return;
  bot.stop();
  bot = null;
}

module.exports = { initBot, sendAdminNotification, stopBot };
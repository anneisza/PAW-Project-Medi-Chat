'use strict';

const { sendAdminNotification } = require('../bot/handles/bot');

const AKSI = {
  create: ['Baru Ditambahkan', 'Berhasil disimpan'],
  update: ['Diperbarui', 'Berhasil disimpan'],
  remove: ['Dihapus', 'Berhasil dihapus'],
};

/** Menyusun pesan teks biasa (tanpa parse_mode, jadi input user aman). */
function formatNotification(activity, fields = {}, status = 'Berhasil disimpan') {
  const lines = Object.entries(fields)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([label, value]) => `${label}: ${String(value).replace(/\s+/g, ' ').trim().slice(0, 300)}`);

  return ['NOTIFIKASI MEDI-CHAT', `Aktivitas: ${activity}`, ...lines, '', `Status: ${status}`].join('\n');
}

/**
 * Fire-and-forget: response web tidak menunggu Telegram,
 * dan kegagalan apa pun tidak sampai ke controller.
 */
function notifyAdmin(activity, fields, status) {
  try {
    void sendAdminNotification(formatNotification(activity, fields, status));
  } catch (err) {
    console.error('[telegram] gagal menyusun notifikasi:', err.message);
  }
}

/** Notifikasi CRUD dashboard. aksi: 'create' | 'update' | 'remove' */
function notifyCrud(entitas, aksi, fields) {
  const [kata, status] = AKSI[aksi];
  notifyAdmin(`${entitas} ${kata}`, fields, status);
}

module.exports = { formatNotification, notifyAdmin, notifyCrud };

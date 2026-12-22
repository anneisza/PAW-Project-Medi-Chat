//ini rev
//ini file baru

const model = require('../services/pengumumanService');
const makeController = require('../utils/makeController');
const { notifyCrud } = require('../utils/telegramNotify');

module.exports = makeController({
  model,
  label: 'pengumuman',
  onSuccess: (aksi, d) =>
    notifyCrud('Pengumuman', aksi, { Judul: d.judul, Tanggal: d.tanggal }),
  fields: [
    { key: 'judul', label: 'Judul', type: 'text', max: 150 },
    { key: 'tanggal', label: 'Tanggal', type: 'date' },
    { key: 'isi', label: 'Isi pengumuman', type: 'text', max: 1000 },
  ],
});
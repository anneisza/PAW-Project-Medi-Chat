//ini rev
//file baru

const model = require('../services/biayaService');
const makeController = require('../utils/makeController');
const kat = require('../utils/kategori');
const { notifyCrud } = require('../utils/telegramNotify');
const { formatRupiah } = require('../utils/format');

// umum dan cito bernilai null di luar kategori Visite
const rupiah = (n) => (n === null || n === undefined ? null : formatRupiah(n));

module.exports = makeController({
  model,
  label: 'biaya',
  onSuccess: (aksi, d) =>
    notifyCrud('Biaya Layanan', aksi, {
      Kategori: d.kategori,
      'Tindakan/Kelas': d.nama,
      [d.kategori === kat.VISITE ? 'Tarif dr. Spesialis' : 'Tarif']: rupiah(d.tarif),
      'Tarif dr. Umum': rupiah(d.umum),
      'Cito/Libur': rupiah(d.cito),
    }),
  // tarif dr. umum dan cito wajib hanya untuk kategori Visite
  fields: (body) => {
    const visite = body.kategori === kat.VISITE;
    return [
      { key: 'kategori', label: 'Kategori', type: 'enum', options: kat.SEMUA },
      { key: 'nama', label: 'Tindakan / Kelas', type: 'text', max: 150 },
      { key: 'tarif', label: 'Tarif', type: 'int' },
      { key: 'umum', label: 'Tarif dr. Umum', type: 'int', required: visite },
      { key: 'cito', label: 'Cito/Libur dr. Spesialis', type: 'int', required: visite },
    ];
  },
  // kategori selain Visite: umum dan cito dikosongkan
  prepare: (d) => (d.kategori === kat.VISITE ? d : { ...d, umum: null, cito: null }),
});
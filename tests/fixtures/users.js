import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const bcrypt = require('bcrypt');

export const validAdminCredentials = {
  username: 'admin',
  password: 'PasswordAdmin123!',
};

export const wrongPasswordCredentials = {
  username: 'admin',
  password: 'PasswordSalah!',
};

export const adminDbRecord = {
  id: 1,
  username: validAdminCredentials.username,
  password_hash: bcrypt.hashSync(validAdminCredentials.password, 10),
};

export const validJadwalPayload = {
  layanan: 'Poli Umum',
  dokter: 'dr. Budi Santoso',
  ruangan: 'Ruang 1',
  hari: 'Senin - Jumat',
  jam: '08.00 - 12.00',
  status: 'Tersedia',
};
const model = require('../models/pengumumanModel');

// Dipakai bersama oleh web (controller) dan bot Telegram
module.exports = {
  getAll: () => model.getAll(),
  getById: (id) => model.getById(id),
  create: (data) => model.create(data),
  update: (id, data) => model.update(id, data),
  remove: (id) => model.remove(id),
};
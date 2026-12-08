const express = require('express');

const securityController = require(
  '../controllers/security.controller'
);

const router = express.Router();

// Demo hanya boleh digunakan secara lokal
router.use((req, res, next) => {
  const local = [
    '127.0.0.1',
    '::1',
    '::ffff:127.0.0.1'
  ].includes(req.socket.remoteAddress);

  if (process.env.NODE_ENV === 'production' || !local) {
    return res.status(404).send('Halaman tidak ditemukan');
  }

  next();
});

router.get('/', securityController.index);
router.post('/', securityController.test);

module.exports = router;
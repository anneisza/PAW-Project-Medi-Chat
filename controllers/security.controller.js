const pool = require('../config/database');
const validate = require('../utils/validate');
const ejs = require('ejs');

const contohHTML = {
  bold: '<b>apa gitu</b>',
  image: '<img src=x onerror=alert(1)>'
};

exports.index = (req, res) => {
  res.render('security', {
    validasi: null,
    sanitasi: null,
    input: '',
    rawHTML: '',
    keyword: '',
    hasil: null
  });
};

exports.test = async (req, res, next) => {
  try {
    let validasi = null;
    let sanitasi = null;
    let input = '';
    let rawHTML = '';
    let keyword = '';
    let hasil = null;

    const { jenis } = req.body;

    // 1. Validasi server-side
    if (jenis === 'validasi') {
      validasi = validate(req.body, [
        {
          key: 'nama',
          label: 'Nama',
          type: 'text',
          max: 150
        },
        {
          key: 'tarif',
          label: 'Tarif',
          type: 'int'
        }
      ]);
    }

    // 2. Sanitasi input
    if (jenis === 'sanitasi') {
      const sebelum = typeof req.body.teks === 'string'
        ? req.body.teks : '';

      const sesudah = sebelum.trim();

      sanitasi = {
        sebelum,
        sesudah
      };
    }

    // 3. HTML Escaping
    if (jenis === 'escaping') {
      input = req.body.contoh === 'image'
        ? contohHTML.image
        : contohHTML.bold;

      rawHTML = ejs.render('<%- input %>', { input });
    }

    // 4. SQL Injection
    if (jenis === 'sql') {
      keyword = typeof req.body.keyword === 'string'
        ? req.body.keyword.trim() : '';

      const result = await pool.query(
        'SELECT id, nama, tarif FROM biaya WHERE nama ILIKE $1 ORDER BY id',
        [`%${keyword}%`]
      );

      hasil = result.rows;
    }

    const status = validasi && validasi.errors.length
      ? 400 : 200;

    res.status(status).render('security', {
      validasi,
      sanitasi,
      input,
      rawHTML,
      keyword,
      hasil
    });

  } catch (error) {
    next(error);
  }
};
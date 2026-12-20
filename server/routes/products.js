const express = require('express');
const { db } = require('../db');
const { formatProduct } = require('./looks');

const router = express.Router();

router.get('/', (req, res) => {
  const { search = '', category = '', lookId = '', season = '', sort = 'featured' } = req.query;

  let sql = `
    SELECT p.*, l.collab, l.season
    FROM products p
    JOIN looks l ON l.id = p.look_id
    WHERE 1=1
  `;
  const params = [];

  if (lookId && lookId !== 'ALL') {
    sql += ' AND p.look_id = ?';
    params.push(lookId);
  }

  if (category && category !== 'ALL') {
    sql += ' AND (p.category = ? OR p.gender = ?)';
    params.push(category, category);
  }

  if (season && season !== 'ALL') {
    sql += ' AND l.season = ?';
    params.push(season);
  }

  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    sql += ' AND (p.name LIKE ? OR p.caption LIKE ? OR p.sku LIKE ? OR p.category LIKE ? OR l.collab LIKE ?)';
    params.push(q, q, q, q, q);
  }

  if (sort === 'price-asc') {
    sql += ' ORDER BY p.price_usd ASC';
  } else if (sort === 'price-desc') {
    sql += ' ORDER BY p.price_usd DESC';
  } else {
    sql += ' ORDER BY l.sort_order ASC, p.rowid ASC';
  }

  const rows = db.prepare(sql).all(...params);
  const products = rows.map((row) => ({
    ...formatProduct(row),
    collab: row.collab,
    season: row.season
  }));

  res.json({ products });
});

module.exports = router;

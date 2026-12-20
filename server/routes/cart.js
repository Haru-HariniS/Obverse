const express = require('express');
const { db } = require('../db');

const router = express.Router();

function getSessionId(req) {
  return (req.headers['x-session-id'] || req.query.sessionId || req.body?.sessionId || 'default-session').toString().trim();
}

function getCartForSession(sessionId) {
  const rows = db.prepare(`
    SELECT c.id, c.session_id, c.product_id, c.size, c.qty,
           c.snapshot_image_path, c.snapshot_caption,
           p.name, p.sku, p.color, p.price_usd, p.stock, p.look_id, p.alt_text,
           l.collab, l.season
    FROM cart_items c
    JOIN products p ON p.id = c.product_id
    JOIN looks l ON l.id = p.look_id
    WHERE c.session_id = ?
    ORDER BY c.id ASC
  `).all(sessionId);

  const subtotal_usd = rows.reduce((sum, r) => sum + r.price_usd * r.qty, 0);
  const total_qty = rows.reduce((sum, r) => sum + r.qty, 0);

  return {
    session_id: sessionId,
    items: rows.map((r) => ({
      id: r.id,
      product_id: r.product_id,
      look_id: r.look_id,
      sku: r.sku,
      name: r.name,
      collab: r.collab,
      season: r.season,
      color: r.color,
      size: r.size,
      qty: r.qty,
      price_usd: r.price_usd,
      stock: r.stock,
      image_path: r.snapshot_image_path,
      caption: r.snapshot_caption,
      alt_text: r.alt_text
    })),
    total_qty,
    subtotal_usd
  };
}

router.get('/', (req, res) => {
  const sessionId = getSessionId(req);
  res.json(getCartForSession(sessionId));
});

router.post('/items', (req, res) => {
  const sessionId = getSessionId(req);
  const { productId, size = 'M', qty = 1 } = req.body || {};
  const addQty = Math.max(1, parseInt(qty, 10) || 1);

  if (!productId) {
    return res.status(400).json({ error: 'productId is required' });
  }

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  if (!product) {
    return res.status(404).json({ error: `Product not found: ${productId}` });
  }

  const existing = db.prepare(
    'SELECT * FROM cart_items WHERE session_id = ? AND product_id = ? AND size = ?'
  ).get(sessionId, productId, size);

  const nextQty = (existing ? existing.qty : 0) + addQty;
  if (nextQty > product.stock) {
    return res.status(409).json({
      error: `Insufficient stock for ${product.name}. Available: ${product.stock}`
    });
  }

  if (existing) {
    db.prepare('UPDATE cart_items SET qty = ? WHERE id = ?').run(nextQty, existing.id);
  } else {
    db.prepare(`
      INSERT INTO cart_items (session_id, product_id, size, qty, snapshot_image_path, snapshot_caption)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(sessionId, product.id, size, addQty, product.image_path, product.caption);
  }

  return res.status(201).json(getCartForSession(sessionId));
});

router.patch('/items/:id', (req, res) => {
  const sessionId = getSessionId(req);
  const itemId = Number(req.params.id);
  const { qty } = req.body || {};
  const nextQty = parseInt(qty, 10);

  if (Number.isNaN(nextQty)) {
    return res.status(400).json({ error: 'Valid qty is required' });
  }

  const row = db.prepare('SELECT * FROM cart_items WHERE id = ? AND session_id = ?').get(itemId, sessionId);
  if (!row) {
    return res.status(404).json({ error: 'Cart item not found' });
  }

  if (nextQty <= 0) {
    db.prepare('DELETE FROM cart_items WHERE id = ?').run(itemId);
    return res.json(getCartForSession(sessionId));
  }

  const product = db.prepare('SELECT stock, name FROM products WHERE id = ?').get(row.product_id);
  if (nextQty > product.stock) {
    return res.status(409).json({
      error: `Insufficient stock for ${product.name}. Available: ${product.stock}`
    });
  }

  db.prepare('UPDATE cart_items SET qty = ? WHERE id = ?').run(nextQty, itemId);
  return res.json(getCartForSession(sessionId));
});

router.delete('/items/:id', (req, res) => {
  const sessionId = getSessionId(req);
  const itemId = Number(req.params.id);
  db.prepare('DELETE FROM cart_items WHERE id = ? AND session_id = ?').run(itemId, sessionId);
  return res.json(getCartForSession(sessionId));
});

module.exports = { router, getCartForSession };

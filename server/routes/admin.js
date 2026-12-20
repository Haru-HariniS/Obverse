const express = require('express');
const { db } = require('../db');
const { adminAuth } = require('../middleware/adminAuth');
const { verifyAssetOnDisk } = require('../assetsMap');
const { formatProduct } = require('./looks');

const router = express.Router();
router.use(adminAuth);

const STATUS_TO_STEP = {
  Confirmed: 1,
  Inspection: 2,
  'In Transit': 3,
  Delivered: 4,
  Cancelled: 1
};

router.get('/summary', (req, res) => {
  const products = db.prepare(`
    SELECT p.*, l.collab, l.season
    FROM products p
    JOIN looks l ON l.id = p.look_id
    ORDER BY l.sort_order ASC, p.rowid ASC
  `).all().map((r) => ({ ...formatProduct(r), collab: r.collab, season: r.season }));

  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all().map((o) => ({
    ...o,
    items: db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(o.id)
  }));

  const revenueUsd = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total_usd, 0);
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  res.json({
    metrics: {
      totalProducts: products.length,
      lowStockCount,
      totalOrders: orders.length,
      revenueUsd
    },
    products,
    orders
  });
});

router.post('/products', (req, res) => {
  const {
    id,
    look_id = '01',
    sku,
    name,
    caption,
    alt_text,
    category = 'Outerwear',
    gender = 'Unisex',
    color = 'Black',
    price_usd,
    stock = 10,
    image_path,
    sizes = ['S', 'M', 'L', 'XL'],
    spec = ''
  } = req.body || {};

  if (!id || !sku || !name || !caption || price_usd === undefined || !image_path) {
    return res.status(400).json({ error: 'id, sku, name, caption, price_usd, and image_path are required' });
  }

  const disk = verifyAssetOnDisk(image_path);
  if (!disk.exists) {
    return res.status(400).json({ error: `Invalid image_path (${disk.error}): ${image_path}` });
  }

  try {
    db.prepare(`
      INSERT INTO products (id, look_id, sku, name, caption, alt_text, category, gender, color, price_usd, stock, asset_key, image_path, sizes_json, spec)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id.trim(),
      look_id,
      sku.trim(),
      name.trim(),
      caption.trim(),
      (alt_text || name).trim(),
      category,
      gender,
      color,
      Number(price_usd),
      parseInt(stock, 10) || 0,
      image_path.replace(/^\/assets\//, ''),
      image_path,
      JSON.stringify(sizes),
      spec
    );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id.trim());
    return res.status(201).json({ product: formatProduct(created) });
  } catch (err) {
    return res.status(409).json({ error: err.message });
  }
});

router.patch('/products/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const allowed = ['name', 'caption', 'alt_text', 'category', 'gender', 'color', 'price_usd', 'stock', 'spec', 'image_path'];
  const updates = [];
  const params = [];

  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      if (key === 'image_path') {
        const disk = verifyAssetOnDisk(req.body[key]);
        if (!disk.exists) {
          return res.status(400).json({ error: `Invalid image_path: ${disk.error}` });
        }
      }
      updates.push(`${key} = ?`);
      params.push(key === 'price_usd' ? Number(req.body[key]) : key === 'stock' ? parseInt(req.body[key], 10) : req.body[key]);
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  params.push(req.params.id);
  db.prepare(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  return res.json({ product: formatProduct(updated) });
});

router.delete('/products/:id', (req, res) => {
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }
  return res.json({ deleted: true, id: req.params.id });
});

router.patch('/orders/:id/status', (req, res) => {
  const { status } = req.body || {};
  if (!status || !STATUS_TO_STEP[status]) {
    return res.status(400).json({
      error: `Invalid status. Allowed: ${Object.keys(STATUS_TO_STEP).join(', ')}`
    });
  }

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const step = STATUS_TO_STEP[status];
  db.prepare('UPDATE orders SET status = ?, step = ? WHERE id = ?').run(status, step, req.params.id);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  return res.json({ order: updated });
});

module.exports = router;

const express = require('express');
const { db } = require('../db');

const router = express.Router();

function getSessionId(req) {
  return (req.headers['x-session-id'] || req.query.sessionId || req.body?.sessionId || 'default-session').toString().trim();
}

function hydrateOrder(order) {
  const items = db.prepare(`
    SELECT oi.*, p.color, l.collab, l.season
    FROM order_items oi
    LEFT JOIN products p ON p.id = oi.product_id
    LEFT JOIN looks l ON l.id = p.look_id
    WHERE oi.order_id = ?
    ORDER BY oi.id ASC
  `).all(order.id);

  return {
    ...order,
    items
  };
}

router.get('/', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  res.json({ orders: orders.map(hydrateOrder) });
});

router.get('/:orderNumber', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(req.params.orderNumber);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json({ order: hydrateOrder(order) });
});

router.post('/', (req, res) => {
  const sessionId = getSessionId(req);
  const {
    customerName = 'Soren Lindqvist',
    customerEmail = 'soren@obverse.archive',
    shippingAddress = '412 Mercer Street, Suite 4B, New York, NY 10013',
    currency = 'USD',
    shippingTier = 'express',
    promoCode = '',
    items: bodyItems
  } = req.body || {};

  if (!customerName.trim() || !customerEmail.trim() || !shippingAddress.trim()) {
    return res.status(400).json({ error: 'Customer name, email, and shipping address are required' });
  }

  let requestedItems = [];
  if (Array.isArray(bodyItems) && bodyItems.length > 0) {
    requestedItems = bodyItems.map((i) => ({
      product_id: i.productId || i.id,
      size: i.size || 'M',
      qty: Math.max(1, parseInt(i.qty, 10) || 1)
    }));
  } else {
    requestedItems = db.prepare(
      'SELECT product_id, size, qty FROM cart_items WHERE session_id = ?'
    ).all(sessionId);
  }

  if (requestedItems.length === 0) {
    return res.status(400).json({ error: 'Bag is empty' });
  }

  const orderNumber = `OBV-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  db.exec('BEGIN IMMEDIATE');
  try {
    let subtotalUsd = 0;
    const verifiedLines = [];

    for (const line of requestedItems) {
      const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(line.product_id);
      if (!prod) {
        throw Object.assign(new Error(`Product not found: ${line.product_id}`), { status: 404 });
      }
      if (prod.stock < line.qty) {
        throw Object.assign(
          new Error(`Insufficient stock for ${prod.name}. Available: ${prod.stock}`),
          { status: 409 }
        );
      }

      db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(line.qty, prod.id);
      subtotalUsd += prod.price_usd * line.qty;
      verifiedLines.push({
        product_id: prod.id,
        title: prod.name,
        caption: prod.caption,
        size: line.size,
        qty: line.qty,
        unit_price_usd: prod.price_usd,
        image_path: prod.image_path
      });
    }

    const discountUsd = promoCode.trim().toUpperCase() === 'OBV10' ? subtotalUsd * 0.1 : 0;
    const discountedSubtotal = subtotalUsd - discountUsd;
    const shippingUsd = shippingTier === 'priority' ? 35 : (discountedSubtotal >= 500 ? 0 : 25);
    const totalUsd = discountedSubtotal + shippingUsd;
    const courier = shippingTier === 'priority'
      ? 'Archive Priority Air · FedEx-882104'
      : 'Express Courier · DHL-994182';

    const orderResult = db.prepare(`
      INSERT INTO orders (order_number, customer_name, customer_email, shipping_address, currency, subtotal_usd, shipping_usd, total_usd, status, courier, step)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?, 1)
    `).run(
      orderNumber,
      customerName.trim(),
      customerEmail.trim(),
      shippingAddress.trim(),
      currency,
      discountedSubtotal,
      shippingUsd,
      totalUsd,
      courier
    );

    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, title, caption, size, qty, unit_price_usd, image_path)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const line of verifiedLines) {
      insertOrderItem.run(
        orderResult.lastInsertRowid,
        line.product_id,
        line.title,
        line.caption,
        line.size,
        line.qty,
        line.unit_price_usd,
        line.image_path
      );
    }

    db.prepare('DELETE FROM cart_items WHERE session_id = ?').run(sessionId);
    db.exec('COMMIT');

    const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderResult.lastInsertRowid);
    return res.status(201).json({ order: hydrateOrder(created) });
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(err.status || 500).json({ error: err.message || 'Checkout failed' });
  }
});

module.exports = router;

const express = require('express');
const { db } = require('../db');

const router = express.Router();

function formatProduct(p) {
  return {
    id: p.id,
    look_id: p.look_id,
    lookId: p.look_id,
    sku: p.sku,
    name: p.name,
    caption: p.caption,
    alt_text: p.alt_text,
    category: p.category,
    gender: p.gender,
    color: p.color,
    price_usd: p.price_usd,
    price: p.price_usd,
    stock: p.stock,
    asset_key: p.asset_key,
    image_path: p.image_path,
    image_url: p.image_path,
    productImage: p.image_path,
    sizes: JSON.parse(p.sizes_json || '["S","M","L","XL"]'),
    x: p.hotspot_x,
    y: p.hotspot_y,
    side: p.hotspot_side,
    swatches: JSON.parse(p.swatches_json || '["#0d0d0d"]'),
    spec: p.spec
  };
}

router.get('/', (req, res) => {
  const looks = db.prepare('SELECT * FROM looks ORDER BY sort_order ASC').all();
  const products = db.prepare('SELECT * FROM products ORDER BY rowid ASC').all();

  const payload = looks.map((look) => {
    const items = products
      .filter((p) => p.look_id === look.id)
      .map((p) => ({
        ...formatProduct(p),
        collab: look.collab,
        season: look.season
      }));

    return {
      id: look.id,
      code: look.code,
      collab: look.collab,
      leftWord: look.left_word,
      rightWord: look.right_word,
      seamLabel: look.seam_label,
      season: look.season,
      asset_key: look.asset_key,
      hero_image_path: look.hero_image_path,
      image: look.hero_image_path,
      caption: look.caption,
      sort_order: look.sort_order,
      items,
      products: items
    };
  });

  res.json({ looks: payload });
});

module.exports = { router, formatProduct };

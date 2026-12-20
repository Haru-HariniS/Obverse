const express = require('express');
const { db } = require('../db');
const { verifyAssetOnDisk } = require('../assetsMap');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ ok: true, service: 'battebox-obverse', timestamp: new Date().toISOString() });
});

router.get('/assets', (req, res) => {
  const looks = db.prepare('SELECT id, code, collab, hero_image_path, caption FROM looks ORDER BY sort_order').all();
  const products = db.prepare('SELECT id, sku, name, image_path, caption FROM products ORDER BY id').all();

  const checks = [];
  let failures = 0;

  for (const look of looks) {
    const disk = verifyAssetOnDisk(look.hero_image_path);
    const hasCaption = Boolean(look.caption && look.caption.trim().length > 0);
    const ok = disk.exists && hasCaption;
    if (!ok) failures += 1;
    checks.push({
      entity: 'look',
      id: look.id,
      label: look.collab,
      image_url: look.hero_image_path,
      caption: look.caption,
      hasCaption,
      existsOnDisk: disk.exists,
      bytes: disk.size,
      error: !hasCaption ? 'Missing caption' : disk.error
    });
  }

  for (const prod of products) {
    const disk = verifyAssetOnDisk(prod.image_path);
    const hasCaption = Boolean(prod.caption && prod.caption.trim().length > 0);
    const ok = disk.exists && hasCaption;
    if (!ok) failures += 1;
    checks.push({
      entity: 'product',
      id: prod.id,
      label: prod.name,
      sku: prod.sku,
      image_url: prod.image_path,
      caption: prod.caption,
      hasCaption,
      existsOnDisk: disk.exists,
      bytes: disk.size,
      error: !hasCaption ? 'Missing caption' : disk.error
    });
  }

  const statusCode = failures === 0 ? 200 : 500;
  res.status(statusCode).json({
    ok: failures === 0,
    totalChecked: checks.length,
    failures,
    assets: checks
  });
});

module.exports = router;

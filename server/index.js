require('dotenv').config();
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const { db } = require('./db');
const { seedDatabase } = require('./seed');
const { ASSET_ROOTS, verifyAssetOnDisk } = require('./assetsMap');

const healthRoutes = require('./routes/health');
const { router: looksRoutes } = require('./routes/looks');
const productsRoutes = require('./routes/products');
const { router: cartRoutes } = require('./routes/cart');
const ordersRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

// Auto-seed if looks/products are empty
const lookCount = db.prepare('SELECT COUNT(*) AS cnt FROM looks').get().cnt;
if (lookCount === 0) {
  seedDatabase();
}

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '1mb' }));

// Lossless static asset serving with explicit caching & Content-Type
for (const [mountPath, diskDir] of Object.entries(ASSET_ROOTS)) {
  app.use(
    mountPath,
    express.static(diskDir, {
      maxAge: '1h',
      etag: true,
      immutable: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.png')) res.setHeader('Content-Type', 'image/png');
        else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) res.setHeader('Content-Type', 'image/jpeg');
        else if (filePath.endsWith('.webp')) res.setHeader('Content-Type', 'image/webp');
      }
    })
  );
}

// API routes
app.use('/api/health', healthRoutes);
app.use('/api/looks', looksRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/checkout', ordersRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/admin', adminRoutes);

// Frontend static JS/assets
app.use('/js', express.static(path.join(PUBLIC_DIR, 'js')));

// Clean frontend page routes
app.get(['/', '/lookbook', '/ObverseLookbook.html', '/obverse-lookbook/ObverseLookbook.html'], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'lookbook.html'));
});
app.get(['/catalog', '/shop', '/ObverseCatalog.html', '/obverse-catalog/ObverseCatalog.html'], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'catalog.html'));
});
app.get(['/checkout', '/cart', '/ObverseCheckout.html', '/obverse-checkout/ObverseCheckout.html'], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'checkout.html'));
});
app.get(['/orders', '/account', '/ObverseOrders.html', '/obverse-orders/ObverseOrders.html', '/obverse-account/ObverseAccount.html'], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'orders.html'));
});
app.get('/admin', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'admin.html'));
});

function verifyStartupAssets() {
  const looks = db.prepare('SELECT id, hero_image_path, caption FROM looks').all();
  const products = db.prepare('SELECT id, category, image_path, caption FROM products').all();
  let okCount = 0;
  for (const l of looks) {
    const res = verifyAssetOnDisk(l.hero_image_path);
    if (!res.exists || !l.caption) {
      console.error(`[ASSET CHECK FAILED] Look ${l.id}: ${l.hero_image_path} (${res.error || 'missing caption'})`);
    } else {
      okCount += 1;
    }
  }
  const presentCategories = new Set();
  for (const p of products) {
    presentCategories.add(p.category);
    const res = verifyAssetOnDisk(p.image_path);
    if (!res.exists || !p.caption) {
      console.error(`[ASSET CHECK FAILED] Product ${p.id}: ${p.image_path} (${res.error || 'missing caption'})`);
    } else {
      okCount += 1;
    }
  }
  const expectedCategories = ['Outerwear', 'Tops / Jumpsuits', 'Trousers', 'Footwear', 'Accessories'];
  const missingCats = expectedCategories.filter((c) => !presentCategories.has(c));
  if (missingCats.length > 0) {
    console.warn(`[OBVERSE] Unmapped storefront categories: ${missingCats.join(', ')}`);
  }
  console.log(`[OBVERSE] Verified ${okCount} seeded look & product assets on disk across ${presentCategories.size} categories.`);
}

if (require.main === module) {
  app.listen(PORT, () => {
    verifyStartupAssets();
    console.log(`[OBVERSE] Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;

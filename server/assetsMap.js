const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const STITCH_DIR = path.join(ROOT_DIR, 'stitch_battebox');

const ASSET_ROOTS = {
  '/assets/catalog/': path.join(STITCH_DIR, 'obverse_shop_all_catalog', 'images'),
  '/assets/lookbook/': path.join(STITCH_DIR, 'obverse_interactive_lookbook', 'images'),
  '/assets/cart/': path.join(STITCH_DIR, 'obverse_cart_checkout', 'images'),
  '/assets/orders/': path.join(STITCH_DIR, 'obverse_archive_account_orders', 'images'),
  '/assets/hero/': path.join(STITCH_DIR, 'whatsapp_image_2026_12_14_at_9_49_01_pm_d9583a.jpg'),
  '/assets/extra/': path.join(ROOT_DIR, 'public', 'assets-extra')
};

function resolveAssetPath(urlPath) {
  if (!urlPath || typeof urlPath !== 'string') return null;
  for (const [prefix, dir] of Object.entries(ASSET_ROOTS)) {
    if (urlPath.startsWith(prefix)) {
      const rel = urlPath.slice(prefix.length);
      if (!rel || rel.includes('..') || rel.includes('\\')) return null;
      const fullPath = path.resolve(dir, rel);
      if (!fullPath.startsWith(path.resolve(dir))) return null;
      return fullPath;
    }
  }
  return null;
}

function verifyAssetOnDisk(urlPath) {
  const fullPath = resolveAssetPath(urlPath);
  if (!fullPath) {
    return { exists: false, size: 0, fullPath: null, error: 'Invalid asset route prefix' };
  }
  if (!fs.existsSync(fullPath)) {
    return { exists: false, size: 0, fullPath, error: 'File not found on disk' };
  }
  const stat = fs.statSync(fullPath);
  if (!stat.isFile() || stat.size === 0) {
    return { exists: false, size: stat.size, fullPath, error: 'File is empty or not a regular file' };
  }
  return { exists: true, size: stat.size, fullPath, error: null };
}

module.exports = { ASSET_ROOTS, STITCH_DIR, resolveAssetPath, verifyAssetOnDisk };

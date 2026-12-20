const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT_DIR = path.resolve(__dirname, '..');
const rawDbPath = process.env.DB_PATH || (process.env.VERCEL ? '/tmp/obverse.db' : './data/obverse.db');
const DB_PATH = path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(ROOT_DIR, rawDbPath);

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS looks (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      collab TEXT NOT NULL,
      left_word TEXT NOT NULL,
      right_word TEXT NOT NULL,
      seam_label TEXT NOT NULL,
      season TEXT NOT NULL,
      asset_key TEXT NOT NULL,
      hero_image_path TEXT NOT NULL,
      caption TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      look_id TEXT NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      caption TEXT NOT NULL,
      alt_text TEXT NOT NULL,
      category TEXT NOT NULL,
      gender TEXT NOT NULL DEFAULT 'Unisex',
      color TEXT NOT NULL,
      price_usd REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      asset_key TEXT NOT NULL,
      image_path TEXT NOT NULL,
      sizes_json TEXT NOT NULL DEFAULT '["S","M","L","XL"]',
      hotspot_x REAL DEFAULT 0.45,
      hotspot_y REAL DEFAULT 0.45,
      hotspot_side TEXT DEFAULT 'left',
      swatches_json TEXT NOT NULL DEFAULT '["#0d0d0d"]',
      spec TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (look_id) REFERENCES looks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      size TEXT NOT NULL,
      qty INTEGER NOT NULL DEFAULT 1,
      snapshot_image_path TEXT NOT NULL,
      snapshot_caption TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(session_id, product_id, size),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      subtotal_usd REAL NOT NULL,
      shipping_usd REAL NOT NULL,
      total_usd REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      courier TEXT NOT NULL DEFAULT 'Express Courier · DHL-994182',
      step INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id TEXT NOT NULL,
      title TEXT NOT NULL,
      caption TEXT NOT NULL,
      size TEXT NOT NULL,
      qty INTEGER NOT NULL,
      unit_price_usd REAL NOT NULL,
      image_path TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);
}

initSchema();

module.exports = { db, DB_PATH, ROOT_DIR, initSchema };

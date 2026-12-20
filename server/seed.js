require('dotenv').config();
const { db } = require('./db');

const SEED_LOOKS = [
  {
    id: '01',
    code: 'LOOK-01',
    collab: 'Asker × KODA',
    left_word: 'ASKER',
    right_word: 'KODA',
    seam_label: '01 — ASKER',
    season: 'AW26',
    asset_key: 'lookbook/image_6.png',
    hero_image_path: '/assets/lookbook/image_6.png',
    caption: 'Look 01 — Asker × KODA (AW26): Full-body carbon techwear trench & articulated strap boot studio figure.',
    sort_order: 1
  },
  {
    id: '02',
    code: 'LOOK-02',
    collab: 'Vesper × RUNE',
    left_word: 'VESPER',
    right_word: 'RUNE',
    seam_label: '02 — VESPER',
    season: 'SS27',
    asset_key: 'catalog/image_2.png',
    hero_image_path: '/assets/catalog/image_2.png',
    caption: 'Look 02 — Vesper × RUNE (SS27): Slate insulated technical parka & black ripstop cargo trouser.',
    sort_order: 2
  },
  {
    id: '03',
    code: 'LOOK-03',
    collab: 'Lumen × AISO',
    left_word: 'LUMEN',
    right_word: 'AISO',
    seam_label: '03 — LUMEN',
    season: 'SS27',
    asset_key: 'catalog/image_5.png',
    hero_image_path: '/assets/catalog/image_5.png',
    caption: 'Look 03 — Lumen × AISO (SS27): Bone translucent ripstop layered coat over technical wool.',
    sort_order: 3
  },
  {
    id: '04',
    code: 'LOOK-04',
    collab: 'Nord × HALE',
    left_word: 'NORD',
    right_word: 'HALE',
    seam_label: '04 — NORD',
    season: 'AW26',
    asset_key: 'catalog/image_4.png',
    hero_image_path: '/assets/catalog/image_4.png',
    caption: 'Look 04 — Nord × HALE (AW26): Charcoal deep double-pleat trouser with concealed zip hem.',
    sort_order: 4
  },
  {
    id: '05',
    code: 'LOOK-05',
    collab: 'OBVERSE × ARCHIVE',
    left_word: 'OBVERSE',
    right_word: 'ARCHIVE',
    seam_label: '05 — ARCHIVE',
    season: 'AW26',
    asset_key: 'hero/screen.jpeg',
    hero_image_path: '/assets/hero/screen.jpeg',
    caption: 'Look 05 — OBVERSE × ARCHIVE (AW26): Studio editorial pair reference featuring tailored outerwear & knitwear.',
    sort_order: 5
  }
];

const SEED_PRODUCTS = [
  {
    id: 'ak-trench',
    look_id: '01',
    sku: 'OBV-AK07-TRN',
    name: 'AK 07 Tech Trench',
    caption: 'AK 07 Tech Trench — Carbon 3-layer storm-sealed belted trench coat (Asker × KODA, AW26).',
    alt_text: 'AK 07 Tech Trench in Carbon with waist belt and storm collar',
    category: 'Outerwear',
    gender: 'Men',
    color: 'Carbon',
    price_usd: 1240,
    stock: 12,
    asset_key: 'catalog/image_1.png',
    image_path: '/assets/catalog/image_1.png',
    sizes_json: JSON.stringify(['S', 'M', 'L', 'XL']),
    hotspot_x: 0.44,
    hotspot_y: 0.38,
    hotspot_side: 'left',
    swatches_json: JSON.stringify(['#1c1c1c', '#454747', '#8b8b8b']),
    spec: '3-layer storm-sealed membrane with taped seams and concealed magnetic storm flap.'
  },
  {
    id: 'vr-parka',
    look_id: '02',
    sku: 'OBV-VR03-PRK',
    name: 'VR 03 Padded Parka',
    caption: 'VR 03 Padded Parka — Slate Primaloft Gold insulated hooded technical parka (Vesper × RUNE, SS27).',
    alt_text: 'VR 03 Padded Parka in Slate with storm hood and flap pockets',
    category: 'Outerwear',
    gender: 'Women',
    color: 'Slate',
    price_usd: 980,
    stock: 9,
    asset_key: 'catalog/image_2.png',
    image_path: '/assets/catalog/image_2.png',
    sizes_json: JSON.stringify(['S', 'M', 'L', 'XL']),
    hotspot_x: 0.47,
    hotspot_y: 0.30,
    hotspot_side: 'left',
    swatches_json: JSON.stringify(['#5c6166', '#1c1c1c']),
    spec: 'Primaloft Gold insulated technical shell with storm hood and two-way Aquaguard zip.'
  },
  {
    id: 'vr-trouser',
    look_id: '02',
    sku: 'OBV-VR03-CRG',
    name: 'VR 03 Cargo Trouser',
    caption: 'VR 03 Cargo Trouser — Black articulated ripstop cargo trouser (Vesper × RUNE, SS27).',
    alt_text: 'VR 03 Cargo Trouser in Black with gusseted thigh pockets',
    category: 'Trousers',
    gender: 'Men',
    color: 'Black',
    price_usd: 340,
    stock: 18,
    asset_key: 'catalog/image_3.png',
    image_path: '/assets/catalog/image_3.png',
    sizes_json: JSON.stringify(['S', 'M', 'L', 'XL']),
    hotspot_x: 0.59,
    hotspot_y: 0.62,
    hotspot_side: 'right',
    swatches_json: JSON.stringify(['#0d0d0d', '#454747']),
    spec: 'Articulated knee pleats, gusseted cargo pockets, and water-repellent ripstop.'
  },
  {
    id: 'nh-trouser',
    look_id: '04',
    sku: 'OBV-NH09-PLT',
    name: 'NH 09 Pleat Trouser',
    caption: 'NH 09 Pleat Trouser — Charcoal deep double-pleat tailored trouser (Nord × HALE, AW26).',
    alt_text: 'NH 09 Pleat Trouser in Charcoal with crisp front pleats',
    category: 'Trousers',
    gender: 'Women',
    color: 'Charcoal',
    price_usd: 460,
    stock: 14,
    asset_key: 'catalog/image_4.png',
    image_path: '/assets/catalog/image_4.png',
    sizes_json: JSON.stringify(['S', 'M', 'L', 'XL']),
    hotspot_x: 0.56,
    hotspot_y: 0.60,
    hotspot_side: 'right',
    swatches_json: JSON.stringify(['#36383a', '#0d0d0d']),
    spec: 'Deep double-pleat silhouette with concealed zip hem adjusters.'
  },
  {
    id: 'la-coat',
    look_id: '03',
    sku: 'OBV-LA05-LCT',
    name: 'LA 05 Layered Coat',
    caption: 'LA 05 Layered Coat — Bone translucent ripstop double-breasted trench coat (Lumen × AISO, SS27).',
    alt_text: 'LA 05 Layered Coat in Bone with translucent outer shell and waist belt',
    category: 'Outerwear',
    gender: 'Women',
    color: 'Bone',
    price_usd: 1460,
    stock: 7,
    asset_key: 'catalog/image_5.png',
    image_path: '/assets/catalog/image_5.png',
    sizes_json: JSON.stringify(['S', 'M', 'L', 'XL']),
    hotspot_x: 0.44,
    hotspot_y: 0.36,
    hotspot_side: 'left',
    swatches_json: JSON.stringify(['#dcd9d0', '#f2f2f2']),
    spec: 'Translucent outer ripstop layer over structured bone technical wool.'
  },
  {
    id: 'ak-boot',
    look_id: '01',
    sku: 'OBV-AK07-BOT',
    name: 'AK 07 Strap Boot',
    caption: 'AK 07 Strap Boot — Black Vibram lug-sole combat boot with triple tension straps (Asker × KODA, AW26).',
    alt_text: 'AK 07 Strap Boot in Black with quick-release ankle straps and lug outsole',
    category: 'Footwear',
    gender: 'Men',
    color: 'Black',
    price_usd: 560,
    stock: 11,
    asset_key: 'extra/ak_07_strap_boot.png',
    image_path: '/assets/extra/ak_07_strap_boot.png',
    sizes_json: JSON.stringify(['S', 'M', 'L', 'XL']),
    hotspot_x: 0.60,
    hotspot_y: 0.79,
    hotspot_side: 'right',
    swatches_json: JSON.stringify(['#0d0d0d', '#333333']),
    spec: 'Vibram articulated lug outsole with quick-release ankle tension straps.'
  },
  {
    id: 'ak-belt',
    look_id: '05',
    sku: 'OBV-AK07-BLT',
    name: 'OB 02 Technical Storm Belt',
    caption: 'OB 02 Technical Storm Belt — Carbon water-repellent woven waist strap with matte hardware (OBVERSE × ARCHIVE, AW26).',
    alt_text: 'OB 02 Technical Storm Belt in Carbon woven textile',
    category: 'Accessories',
    gender: 'Unisex',
    color: 'Carbon',
    price_usd: 180,
    stock: 20,
    asset_key: 'extra/ak_07_storm_belt.png',
    image_path: '/assets/extra/ak_07_storm_belt.png',
    sizes_json: JSON.stringify(['S', 'M', 'L', 'XL']),
    hotspot_x: 0.44,
    hotspot_y: 0.52,
    hotspot_side: 'left',
    swatches_json: JSON.stringify(['#1c1c1c', '#454747']),
    spec: '3-layer storm-sealed technical webbing belt with reinforced D-ring keeper.'
  },
  {
    id: 'ob-knit',
    look_id: '05',
    sku: 'OBV-OB04-TOP',
    name: 'OB 04 Studio Tailored Layer',
    caption: 'OB 04 Studio Tailored Layer — Camel & espresso wool overcoat pairing with fine-gauge knitwear (OBVERSE × ARCHIVE, AW26).',
    alt_text: 'OB 04 Studio Tailored Layer editorial ensemble',
    category: 'Tops / Jumpsuits',
    gender: 'Unisex',
    color: 'Camel / Espresso',
    price_usd: 680,
    stock: 8,
    asset_key: 'hero/screen.jpeg',
    image_path: '/assets/hero/screen.jpeg',
    sizes_json: JSON.stringify(['S', 'M', 'L', 'XL']),
    hotspot_x: 0.56,
    hotspot_y: 0.34,
    hotspot_side: 'right',
    swatches_json: JSON.stringify(['#b69574', '#3b2b23']),
    spec: 'Fine-gauge merino base layer paired with structured wool tailoring.'
  }
];

function seedDatabase() {
  const upsertLook = db.prepare(`
    INSERT INTO looks (id, code, collab, left_word, right_word, seam_label, season, asset_key, hero_image_path, caption, sort_order)
    VALUES (@id, @code, @collab, @left_word, @right_word, @seam_label, @season, @asset_key, @hero_image_path, @caption, @sort_order)
    ON CONFLICT(id) DO UPDATE SET
      code = excluded.code,
      collab = excluded.collab,
      left_word = excluded.left_word,
      right_word = excluded.right_word,
      seam_label = excluded.seam_label,
      season = excluded.season,
      asset_key = excluded.asset_key,
      hero_image_path = excluded.hero_image_path,
      caption = excluded.caption,
      sort_order = excluded.sort_order
  `);

  const upsertProduct = db.prepare(`
    INSERT INTO products (id, look_id, sku, name, caption, alt_text, category, gender, color, price_usd, stock, asset_key, image_path, sizes_json, hotspot_x, hotspot_y, hotspot_side, swatches_json, spec)
    VALUES (@id, @look_id, @sku, @name, @caption, @alt_text, @category, @gender, @color, @price_usd, @stock, @asset_key, @image_path, @sizes_json, @hotspot_x, @hotspot_y, @hotspot_side, @swatches_json, @spec)
    ON CONFLICT(id) DO UPDATE SET
      look_id = excluded.look_id,
      sku = excluded.sku,
      name = excluded.name,
      caption = excluded.caption,
      alt_text = excluded.alt_text,
      category = excluded.category,
      gender = excluded.gender,
      color = excluded.color,
      price_usd = excluded.price_usd,
      stock = excluded.stock,
      asset_key = excluded.asset_key,
      image_path = excluded.image_path,
      sizes_json = excluded.sizes_json,
      hotspot_x = excluded.hotspot_x,
      hotspot_y = excluded.hotspot_y,
      hotspot_side = excluded.hotspot_side,
      swatches_json = excluded.swatches_json,
      spec = excluded.spec
  `);

  db.exec('BEGIN');
  try {
    for (const look of SEED_LOOKS) {
      upsertLook.run(look);
    }
    for (const prod of SEED_PRODUCTS) {
      upsertProduct.run(prod);
    }

    const orderCount = db.prepare('SELECT COUNT(*) AS cnt FROM orders').get().cnt;
    if (orderCount === 0) {
      const insertOrder = db.prepare(`
        INSERT INTO orders (order_number, customer_name, customer_email, shipping_address, currency, subtotal_usd, shipping_usd, total_usd, status, courier, step, created_at)
        VALUES (@order_number, @customer_name, @customer_email, @shipping_address, @currency, @subtotal_usd, @shipping_usd, @total_usd, @status, @courier, @step, @created_at)
      `);
      const insertOrderItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, title, caption, size, qty, unit_price_usd, image_path)
        VALUES (@order_id, @product_id, @title, @caption, @size, @qty, @unit_price_usd, @image_path)
      `);

      const o1 = insertOrder.run({
        order_number: 'OBV-2026-8419',
        customer_name: 'Soren Lindqvist',
        customer_email: 'soren@obverse.archive',
        shipping_address: '412 Mercer Street, Suite 4B, New York, NY 10013',
        currency: 'USD',
        subtotal_usd: 1580,
        shipping_usd: 0,
        total_usd: 1580,
        status: 'In Transit',
        courier: 'Express Courier · DHL-994182',
        step: 3,
        created_at: '2026-12-18 14:20:00'
      });

      const akTrench = SEED_PRODUCTS.find((p) => p.id === 'ak-trench');
      const vrTrouser = SEED_PRODUCTS.find((p) => p.id === 'vr-trouser');
      insertOrderItem.run({
        order_id: o1.lastInsertRowid,
        product_id: akTrench.id,
        title: akTrench.name,
        caption: akTrench.caption,
        size: 'M',
        qty: 1,
        unit_price_usd: akTrench.price_usd,
        image_path: akTrench.image_path
      });
      insertOrderItem.run({
        order_id: o1.lastInsertRowid,
        product_id: vrTrouser.id,
        title: vrTrouser.name,
        caption: vrTrouser.caption,
        size: 'L',
        qty: 1,
        unit_price_usd: vrTrouser.price_usd,
        image_path: vrTrouser.image_path
      });

      const o2 = insertOrder.run({
        order_number: 'OBV-2026-7904',
        customer_name: 'Soren Lindqvist',
        customer_email: 'soren@obverse.archive',
        shipping_address: '412 Mercer Street, Suite 4B, New York, NY 10013',
        currency: 'USD',
        subtotal_usd: 1440,
        shipping_usd: 0,
        total_usd: 1440,
        status: 'Delivered',
        courier: 'Archive Priority Air · Signed',
        step: 4,
        created_at: '2026-11-04 10:15:00'
      });

      const vrParka = SEED_PRODUCTS.find((p) => p.id === 'vr-parka');
      const nhTrouser = SEED_PRODUCTS.find((p) => p.id === 'nh-trouser');
      insertOrderItem.run({
        order_id: o2.lastInsertRowid,
        product_id: vrParka.id,
        title: vrParka.name,
        caption: vrParka.caption,
        size: 'M',
        qty: 1,
        unit_price_usd: vrParka.price_usd,
        image_path: vrParka.image_path
      });
      insertOrderItem.run({
        order_id: o2.lastInsertRowid,
        product_id: nhTrouser.id,
        title: nhTrouser.name,
        caption: nhTrouser.caption,
        size: 'M',
        qty: 1,
        unit_price_usd: nhTrouser.price_usd,
        image_path: nhTrouser.image_path
      });
    }

    db.exec('COMMIT');
    console.log(`Seeded ${SEED_LOOKS.length} looks, ${SEED_PRODUCTS.length} products, and archive orders.`);
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Seed failed:', err);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, SEED_LOOKS, SEED_PRODUCTS };

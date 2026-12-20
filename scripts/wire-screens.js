const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const STITCH = path.join(ROOT, 'stitch_battebox');
const PUBLIC = path.join(ROOT, 'public');

function applyCommonReplacements(html) {
  return html
    .replaceAll('../obverse-lookbook/ObverseLookbook.html', '/lookbook')
    .replaceAll('../obverse-catalog/ObverseCatalog.html', '/catalog')
    .replaceAll('../obverse-checkout/ObverseCheckout.html', '/checkout')
    .replaceAll('../obverse-orders/ObverseOrders.html', '/orders')
    .replaceAll('../obverse-account/ObverseAccount.html', '/orders')
    .replace(/src="images\/image_(\d)\.png"/g, 'src="/assets/catalog/image_$1.png"')
    .replace(/<script data-stitch-original-script=/, '<script src="/js/obverse-api.js"></script>\n  <script data-stitch-original-script=');
}

function replaceBlock(source, startMarker, endMarker, replacement) {
  const startIdx = source.indexOf(startMarker);
  if (startIdx === -1) throw new Error(`Start marker not found: ${startMarker}`);
  const endIdx = source.indexOf(endMarker, startIdx);
  if (endIdx === -1) throw new Error(`End marker not found: ${endMarker}`);
  return source.slice(0, startIdx) + replacement + source.slice(endIdx + endMarker.length);
}

function wireLookbook() {
  let html = fs.readFileSync(path.join(STITCH, 'obverse_interactive_lookbook', 'code.html'), 'utf8');
  html = applyCommonReplacements(html);

  // 1. Allow vertical page scrolling + seamless studio hero figure blending
  html = html.replace(
    'height: 100dvh;\n      overflow: hidden;',
    'min-height: 100dvh;\n      overflow-y: auto;\n      overflow-x: hidden;'
  );
  html = html.replace(
    '.studio-stage {\n      position: fixed;\n      inset: 0;\n      overflow: hidden;',
    '.studio-stage {\n      position: relative;\n      width: 100%;\n      height: 100dvh;\n      overflow: hidden;'
  );
  html = replaceBlock(
    html,
    '.slide-layer {',
    '/* Moving Wipe Seam */',
    `.slide-layer {
      position: absolute;
      inset: 0;
      padding: 58px 0 68px;
      display: flex;
      align-items: center;
      justify-content: center;
      will-change: clip-path, transform, filter;
    }

    .look-figure-img {
      height: auto;
      max-height: calc(100dvh - 148px);
      max-width: min(76vw, 560px);
      width: auto;
      object-fit: contain;
      object-position: center center;
      background: transparent;
      mix-blend-mode: multiply;
      filter: brightness(1.06) contrast(1.04);
      -webkit-mask-image: radial-gradient(ellipse 68% 82% at 50% 50%, #000 50%, transparent 94%);
      mask-image: radial-gradient(ellipse 68% 82% at 50% 50%, #000 50%, transparent 94%);
      pointer-events: none;
      will-change: transform, filter;
      transition: transform 700ms var(--out), filter 700ms var(--out);
    }

    /* Moving Wipe Seam */`
  );

  // 2. Fix Quick View image frame (prevent flex collapse & 2.6x clipping) + show exact caption
  html = html.replace(
    '<div class="relative w-full aspect-[4/3] bg-surface overflow-hidden border border-outline-variant">',
    '<div class="relative w-full aspect-[4/3] bg-surface overflow-hidden border border-outline-variant shrink-0">'
  );
  html = html.replace(
    'class="w-full h-full object-cover mix-blend-multiply transition-transform duration-700" style="transform: scale(2.6);"',
    'class="w-full h-full object-contain p-2 transition-transform duration-500 hover:scale-110"'
  );
  html = html.replace(
    '<span id="qvPrice" class="font-title text-title-md text-primary tabular-nums">$1,240.00</span>\n      </div>',
    `<span id="qvPrice" class="font-title text-title-md text-primary tabular-nums">$1,240.00</span>
      </div>
      <p id="qvCaption" class="font-body text-body-sm text-on-surface-variant -mt-3"></p>`
  );

  // 3. Fix Search Overlay pills & scrollability
  html = html.replace(
    'class="search-overlay"',
    'class="search-overlay max-h-[85dvh] overflow-y-auto"'
  );
  html = replaceBlock(
    html,
    '<div class="flex flex-wrap items-center gap-2 mt-5" id="catalogFilters">',
    '<div id="searchGrid"',
    `<div class="flex flex-wrap items-center gap-2 mt-5" id="catalogFilters">
        <button type="button" data-cat="ALL" class="cat-filter-btn px-3 py-1 rounded-full bg-on-surface text-surface font-label text-label-sm uppercase tracking-wider">All</button>
        <button type="button" data-cat="Men" class="cat-filter-btn px-3 py-1 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Men</button>
        <button type="button" data-cat="Women" class="cat-filter-btn px-3 py-1 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Women</button>
        <button type="button" data-cat="Outerwear" class="cat-filter-btn px-3 py-1 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Outerwear</button>
        <button type="button" data-cat="Tops / Jumpsuits" class="cat-filter-btn px-3 py-1 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Tops / Jumpsuits</button>
        <button type="button" data-cat="Trousers" class="cat-filter-btn px-3 py-1 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Trousers</button>
        <button type="button" data-cat="Footwear" class="cat-filter-btn px-3 py-1 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Footwear</button>
        <button type="button" data-cat="Accessories" class="cat-filter-btn px-3 py-1 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Accessories</button>
      </div>
      <div id="searchGrid"`
  );

  // Add visible Shop All & Scroll CTA in top-left nav bar right after Fullscreen button
  html = html.replace(
    '<span class="hidden sm:inline">Fullscreen</span>\n        </button>',
    `<span class="hidden sm:inline">Fullscreen</span>
        </button>
        <a href="/catalog" class="hidden md:inline-flex items-center px-3 py-1 rounded-full border border-outline-variant bg-surface-container-low/80 font-label text-label-sm uppercase tracking-wider text-on-surface hover:border-on-surface transition-colors">Shop All</a>`
  );

  // Add Scroll-Down cue button at bottom of Hero Stage
  html = html.replace(
    '<span>HOLD TO ZOOM</span>',
    `<span>HOLD TO ZOOM</span>
        <span class="hidden sm:inline text-outline-variant">·</span>
        <button id="scrollToShopBtn" type="button" class="underline underline-offset-4 hover:text-primary transition-colors pointer-events-auto">SCROLL FOR ALL ITEMS ↓</button>`
  );

  // 4. Inject Full Available Shopping Items Section right after #studioStage
  const shoppingSectionHtml = `
  </div><!-- end #studioStage -->

  <!-- Available Shopping Items Section (Revealed on Scroll Down) -->
  <section id="heroCatalogSection" class="relative z-10 bg-surface border-t border-outline-variant">
    <div class="max-w-[1440px] mx-auto px-[var(--pad)] py-16 flex flex-col gap-8">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <span class="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">AW26 / SS27 Archive</span>
          <h2 class="font-display text-display-lg-mobile md:text-headline-md text-on-surface mt-1">All Items Archive &amp; Details</h2>
        </div>
        <div class="flex flex-col sm:flex-row sm:items-center gap-3">
          <input id="heroShopSearch" type="search" placeholder="Search items, SKU, collab..." class="bg-surface-container-lowest border border-outline-variant px-3 py-1.5 font-body text-body-sm text-on-surface focus:ring-0 focus:border-on-surface w-full sm:w-56" />
          <div class="flex flex-wrap items-center gap-2" id="heroShopPills">
            <button type="button" data-hero-cat="ALL" class="hero-cat-pill px-3.5 py-1.5 rounded-full bg-on-surface text-surface font-label text-label-sm uppercase tracking-wider">All</button>
            <button type="button" data-hero-cat="Outerwear" class="hero-cat-pill px-3.5 py-1.5 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Outerwear</button>
            <button type="button" data-hero-cat="Tops / Jumpsuits" class="hero-cat-pill px-3.5 py-1.5 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Tops / Jumpsuits</button>
            <button type="button" data-hero-cat="Trousers" class="hero-cat-pill px-3.5 py-1.5 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Trousers</button>
            <button type="button" data-hero-cat="Footwear" class="hero-cat-pill px-3.5 py-1.5 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Footwear</button>
            <button type="button" data-hero-cat="Accessories" class="hero-cat-pill px-3.5 py-1.5 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Accessories</button>
            <a href="/catalog" class="ml-2 font-label text-label-sm uppercase tracking-widest text-primary hover:underline">Full Catalog →</a>
          </div>
        </div>
      </div>

      <div id="heroCatalogGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Hydrated from /api/products -->
      </div>
    </div>
  </section>

  <!-- Floating Nav & Drawers Backdrop -->`;

  html = html.replace(
    '  </div>\n\n  <!-- Floating Nav & Drawers Backdrop -->',
    shoppingSectionHtml
  );

  // Replace LOOKS + EXTRA_CATALOG block cleanly
  html = replaceBlock(
    html,
    'const LOOKS = [',
    'const CURRENCIES = {',
    `let LOOKS = [];
      let EXTRA_CATALOG = [];

      const CURRENCIES = {`
  );

  // Replace addToBag cleanly
  html = replaceBlock(
    html,
    'function addToBag(item, look, size, originEl) {',
    'function updateBagUI() {',
    `async function addToBag(item, look, size, originEl) {
        try {
          const cart = await window.ObverseAPI.addToCart(item.id, size, 1);
          bag = cart.items.map(ci => ({
            cartItemId: ci.id,
            item: { id: ci.product_id, name: ci.name, price: ci.price_usd, color: ci.color, productImage: ci.image_path, caption: ci.caption },
            look: { id: ci.look_id, collab: ci.collab, season: ci.season },
            size: ci.size,
            qty: ci.qty
          }));
          updateBagUI();
          if (originEl) flyToBag(originEl, item.productImage || look.image);
          showToast(\`Added \${item.name} (\${size}) to Bag\`);
        } catch (err) {
          showToast(err.message || 'Could not add item to Bag');
        }
      }

      function updateBagUI() {`
  );

  // Replace bag-inc / bag-dec / bag-remove listeners cleanly
  html = replaceBlock(
    html,
    "row.querySelector('.bag-inc').addEventListener('click', () => {",
    "        });\n      }\n\n      // Drawers & Overlays",
    `row.querySelector('.bag-inc').addEventListener('click', async () => {
            const entry = bag[idx];
            if (entry && entry.cartItemId) {
              const cart = await window.ObverseAPI.updateCartItem(entry.cartItemId, entry.qty + 1);
              bag = cart.items.map(ci => ({ cartItemId: ci.id, item: { id: ci.product_id, name: ci.name, price: ci.price_usd, color: ci.color, productImage: ci.image_path, caption: ci.caption }, look: { id: ci.look_id, collab: ci.collab, season: ci.season }, size: ci.size, qty: ci.qty }));
            } else if (entry) { entry.qty += 1; }
            updateBagUI();
          });
          row.querySelector('.bag-dec').addEventListener('click', async () => {
            const entry = bag[idx];
            if (entry && entry.cartItemId) {
              const cart = await window.ObverseAPI.updateCartItem(entry.cartItemId, entry.qty - 1);
              bag = cart.items.map(ci => ({ cartItemId: ci.id, item: { id: ci.product_id, name: ci.name, price: ci.price_usd, color: ci.color, productImage: ci.image_path, caption: ci.caption }, look: { id: ci.look_id, collab: ci.collab, season: ci.season }, size: ci.size, qty: ci.qty }));
            } else if (entry && entry.qty > 1) { entry.qty -= 1; } else { bag.splice(idx, 1); }
            updateBagUI();
          });
          row.querySelector('.bag-remove').addEventListener('click', async () => {
            const entry = bag[idx];
            if (entry && entry.cartItemId) {
              const cart = await window.ObverseAPI.removeCartItem(entry.cartItemId);
              bag = cart.items.map(ci => ({ cartItemId: ci.id, item: { id: ci.product_id, name: ci.name, price: ci.price_usd, color: ci.color, productImage: ci.image_path, caption: ci.caption }, look: { id: ci.look_id, collab: ci.collab, season: ci.season }, size: ci.size, qty: ci.qty }));
            } else { bag.splice(idx, 1); }
            updateBagUI();
          });
        });
      }

      // Drawers & Overlays`
  );

  // Let vertical wheel scroll the page naturally; only horizontal wheel switches slides
  html = replaceBlock(
    html,
    "window.addEventListener('wheel', (e) => {",
    "}, { passive: true });",
    `window.addEventListener('wheel', (e) => {
        if (qvDrawer.classList.contains('open') || bagDrawer.classList.contains('open') || searchOverlay.classList.contains('open') || indexOverlay.classList.contains('open')) return;
        if (wheelLock || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) <= 18) return;
        wheelLock = true;
        goToSlide(currentIdx + (e.deltaX > 0 ? 1 : -1), e.deltaX > 0 ? 1 : -1);
        setTimeout(() => { wheelLock = false; }, 1300);
      }, { passive: true });`
  );

  // Set #qvCaption inside openQuickView
  html = html.replace(
    "document.getElementById('qvColorName').textContent = item.color;",
    `document.getElementById('qvColorName').textContent = item.color;
        const qvCap = document.getElementById('qvCaption');
        if (qvCap) qvCap.textContent = item.caption || item.spec || '';`
  );

  // Replace loadState + Initial Render cleanly (and hydrate #heroCatalogGrid)
  html = replaceBlock(
    html,
    'function loadState() {',
    'updateMeta(LOOKS[0], 0, false);',
    `function loadState() {
        try {
          const savedCurr = localStorage.getItem('obverse_currency');
          if (savedCurr && CURRENCIES[savedCurr]) {
            currency = savedCurr;
            document.getElementById('currencyLabel').textContent = currency;
          }
          const allEntries = getAllCatalogEntries();
          const savedWl = JSON.parse(localStorage.getItem('obverse_wishlist') || '[]');
          savedWl.forEach(entry => {
            const found = allEntries.find(e => e.item.id === entry.id);
            if (found) wishlist.push({ item: found.item, look: found.look, size: entry.size || 'M' });
          });
        } catch (e) {}
      }
      const _origUpdateBag = updateBagUI;
      updateBagUI = function () { _origUpdateBag(); saveState(); };
      const _origUpdateWl = updateWishlistUI;
      updateWishlistUI = function () { _origUpdateWl(); saveState(); };

      let ALL_PRODUCTS = [];
      let heroShopCat = 'ALL';
      let heroShopQuery = '';

      function renderHeroCatalog() {
        const grid = document.getElementById('heroCatalogGrid');
        if (!grid) return;
        const q = heroShopQuery.trim().toLowerCase();
        const items = ALL_PRODUCTS.filter(p => {
          const catOk = heroShopCat === 'ALL' || p.category === heroShopCat || p.gender === heroShopCat;
          const qOk = !q || p.name.toLowerCase().includes(q) || p.caption.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.collab.toLowerCase().includes(q);
          return catOk && qOk;
        });
        if (items.length === 0) {
          grid.innerHTML = '<div class="col-span-full py-12 text-center font-body text-body-md text-on-surface-variant border border-outline-variant bg-surface-container-low">No items available matching your filter.</div>';
          return;
        }
        grid.innerHTML = items.map(item => \`
          <article class="bg-surface-container-low border border-outline-variant flex flex-col" data-hero-item="\${item.id}">
            <div class="relative w-full aspect-[4/5] bg-surface-container border-b border-outline-variant overflow-hidden flex items-center justify-center p-4 group">
              <img src="\${item.image_path}" alt="\${item.alt_text || item.name}" title="\${item.caption}" class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
              <span class="absolute top-3 left-3 px-2 py-0.5 bg-surface-container-lowest/90 border border-outline-variant font-label text-label-sm uppercase tracking-wider text-on-surface">\${item.sku}</span>
              <span class="absolute top-3 right-3 px-2 py-0.5 bg-surface-container-lowest/90 border border-outline-variant font-label text-label-sm uppercase tracking-wider text-on-surface-variant">\${item.stock > 0 ? item.stock + ' in stock' : 'Sold Out'}</span>
              <button type="button" class="hero-qv-btn absolute bottom-3 right-3 px-2.5 py-1 bg-surface-container-lowest/95 border border-outline-variant font-label text-label-sm uppercase tracking-wider text-on-surface hover:border-on-surface">Quick View</button>
            </div>
            <div class="p-5 flex flex-col gap-3 flex-1 justify-between">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">\${item.collab} · \${item.season}</span>
                  <span class="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-on-surface-variant">
                    <span class="w-2.5 h-2.5 rounded-full border border-outline-variant inline-block" style="background:\${(item.swatches && item.swatches[0]) || '#1c1c1c'}"></span>
                    \${item.color}
                  </span>
                </div>
                <div class="flex items-baseline justify-between gap-2 mt-1">
                  <h3 class="font-title text-title-md text-on-surface">\${item.name}</h3>
                  <span class="font-label text-label-md text-primary tabular-nums shrink-0">\${formatPrice(item.price_usd)}</span>
                </div>
                <p class="font-body text-body-sm text-on-surface mt-1.5 leading-snug">\${item.caption}</p>
                <p class="font-body text-body-sm text-on-surface-variant mt-1 leading-snug">\${item.spec || ''}</p>
              </div>
              <div class="flex items-center gap-2 pt-3 border-t border-outline-variant">
                <select aria-label="Select size" class="hero-item-size bg-surface-container-lowest border border-outline-variant px-2.5 py-2 font-label text-label-sm text-on-surface focus:ring-0 focus:border-on-surface">
                  \${(item.sizes || ['S','M','L','XL']).map(sz => \`<option value="\${sz}" \${sz === 'M' ? 'selected' : ''}>\${sz}</option>\`).join('')}
                </select>
                <button type="button" class="hero-add-bag btn-sweep flex-1 py-2 font-label text-label-sm uppercase tracking-widest" \${item.stock <= 0 ? 'disabled' : ''}>
                  <span>\${item.stock > 0 ? 'Add to Bag' : 'Sold Out'}</span>
                </button>
              </div>
            </div>
          </article>
        \`).join('');

        grid.querySelectorAll('[data-hero-item]').forEach(card => {
          const id = card.getAttribute('data-hero-item');
          const prod = ALL_PRODUCTS.find(p => p.id === id);
          card.querySelector('.hero-qv-btn').addEventListener('click', () => {
            openQuickView(
              { id: prod.id, name: prod.name, price: prod.price_usd, color: prod.color, productImage: prod.image_path, caption: prod.caption, swatches: prod.swatches, spec: prod.spec },
              { id: prod.look_id, collab: prod.collab, season: prod.season }
            );
          });
          card.querySelector('.hero-add-bag').addEventListener('click', (e) => {
            const size = card.querySelector('.hero-item-size').value;
            addToBag(
              { id: prod.id, name: prod.name, price: prod.price_usd, color: prod.color, productImage: prod.image_path, caption: prod.caption },
              { id: prod.look_id, collab: prod.collab, season: prod.season },
              size,
              e.currentTarget
            );
          });
        });
      }

      const heroShopSearchEl = document.getElementById('heroShopSearch');
      if (heroShopSearchEl) {
        heroShopSearchEl.addEventListener('input', (e) => {
          heroShopQuery = e.target.value;
          renderHeroCatalog();
        });
      }

      document.querySelectorAll('.hero-cat-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          heroShopCat = btn.getAttribute('data-hero-cat');
          document.querySelectorAll('.hero-cat-pill').forEach(b => {
            b.className = b === btn
              ? 'hero-cat-pill px-3.5 py-1.5 rounded-full bg-on-surface text-surface font-label text-label-sm uppercase tracking-wider'
              : 'hero-cat-pill px-3.5 py-1.5 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface';
          });
          renderHeroCatalog();
        });
      });

      const scrollToShopBtn = document.getElementById('scrollToShopBtn');
      if (scrollToShopBtn) {
        scrollToShopBtn.addEventListener('click', () => {
          document.getElementById('heroCatalogSection').scrollIntoView({ behavior: 'smooth' });
        });
      }

      // Initial Render (Hydrated from /api/looks, /api/products & /api/cart)
      (async function initFromApi() {
        try {
          const [{ looks }, { products }, cartData] = await Promise.all([
            window.ObverseAPI.fetchLooks(),
            window.ObverseAPI.fetchProducts(),
            window.ObverseAPI.fetchCart()
          ]);
          LOOKS = looks || [];
          ALL_PRODUCTS = products || [];
          bag = (cartData.items || []).map(ci => ({
            cartItemId: ci.id,
            item: { id: ci.product_id, name: ci.name, price: ci.price_usd, color: ci.color, productImage: ci.image_path, caption: ci.caption },
            look: { id: ci.look_id, collab: ci.collab, season: ci.season },
            size: ci.size,
            qty: ci.qty
          }));
        } catch (err) {
          console.error('Failed to hydrate lookbook:', err);
        }
        loadState();
        updateBagUI();
        updateWishlistUI();
        renderHeroCatalog();
        if (LOOKS.length > 0) {
          renderWordmark(LOOKS[0], true);
          renderSlideFigure(slideCurrent, LOOKS[0], true);
          renderHotspots(LOOKS[0]);
          updateMeta(LOOKS[0], 0, false);
        }
      })();`
  );

  fs.writeFileSync(path.join(PUBLIC, 'lookbook.html'), html, 'utf8');
  console.log('Wired public/lookbook.html');
}

function wireCatalog() {
  let html = fs.readFileSync(path.join(STITCH, 'obverse_shop_all_catalog', 'code.html'), 'utf8');
  html = applyCommonReplacements(html);

  html = replaceBlock(html, 'const CATALOG = [', 'const CURRENCIES = {', 'let CATALOG = [];\n\n      const CURRENCIES = {');
  html = html.replace('All (10)', 'All');
  html = html.replace(
    '<button type="button" data-cat="Outerwear"',
    '<button type="button" data-cat="Tops / Jumpsuits" class="cat-pill px-3.5 py-1.5 rounded-full border border-outline-variant text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-on-surface">Tops / Jumpsuits</button>\n        <button type="button" data-cat="Outerwear"'
  );
  html = html.replace(
    'class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"',
    'class="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-500"'
  );
  html = html.replace(
    '<span class="block font-body text-body-sm text-on-surface-variant mt-0.5">${item.color} · ${item.category}</span>',
    '<span class="block font-body text-body-sm text-on-surface-variant mt-0.5">${item.color} · ${item.category} · ${item.stock} in stock</span>\n                  <p class="font-body text-body-sm text-on-surface mt-1.5 leading-snug">${item.caption}</p>'
  );

  html = replaceBlock(
    html,
    "card.querySelector('.add-bag').addEventListener('click', () => {",
    "card.querySelector('.wl-toggle').addEventListener('click', () => {",
    `card.querySelector('.add-bag').addEventListener('click', async () => {
            const size = card.querySelector('.item-size').value;
            try {
              const cart = await window.ObverseAPI.addToCart(item.id, size, 1);
              document.getElementById('bagCount').textContent = cart.total_qty;
              showToast(\`Added \${item.name} (\${size}) to Bag\`);
            } catch (err) {
              showToast(err.message || 'Out of stock');
            }
          });
          card.querySelector('.wl-toggle').addEventListener('click', () => {`
  );

  html = html.replace(
    '<img src="${item.productImage}" alt="${item.name}"',
    '<img src="${item.productImage}" alt="${item.alt_text || item.name}" title="${item.caption || item.name}"'
  );

  html = replaceBlock(
    html,
    'loadState();\n      renderCatalog();',
    'loadState();\n      renderCatalog();',
    `(async function initCatalog() {
        loadState();
        try {
          const [{ products }, cart] = await Promise.all([
            window.ObverseAPI.fetchProducts(),
            window.ObverseAPI.fetchCart()
          ]);
          CATALOG = products || [];
          document.getElementById('bagCount').textContent = cart.total_qty || 0;
        } catch (err) {
          console.error('Failed to load catalog:', err);
          showToast('Failed to load catalog');
        }
        renderCatalog();
      })();`
  );

  fs.writeFileSync(path.join(PUBLIC, 'catalog.html'), html, 'utf8');
  console.log('Wired public/catalog.html');
}

function wireCheckout() {
  let html = fs.readFileSync(path.join(STITCH, 'obverse_cart_checkout', 'code.html'), 'utf8');
  html = applyCommonReplacements(html);

  html = replaceBlock(html, 'const LOOKS = [', 'const CURRENCIES = {', 'let LOOKS = [];\n\n      const CURRENCIES = {');

  html = replaceBlock(
    html,
    'function loadInitialState() {',
    'function calculateTotals() {',
    `async function loadInitialState() {
        try {
          const savedCurr = localStorage.getItem('obverse_currency');
          if (savedCurr && CURRENCIES[savedCurr]) currency = savedCurr;
          const cart = await window.ObverseAPI.fetchCart();
          bag = (cart.items || []).map(ci => ({
            cartItemId: ci.id,
            item: { id: ci.product_id, name: ci.name, price: ci.price_usd, color: ci.color, productImage: ci.image_path, caption: ci.caption, alt_text: ci.alt_text },
            look: { id: ci.look_id, collab: ci.collab, season: ci.season },
            size: ci.size,
            qty: ci.qty
          }));
        } catch (e) {
          console.error('Failed to load cart:', e);
        }
        document.getElementById('currencyLabel').textContent = currency;
      }

      function calculateTotals() {`
  );

  html = replaceBlock(
    html,
    "row.querySelector('.cart-inc').addEventListener('click', () => {",
    "document.getElementById('summarySubtotal').textContent = formatPrice(subtotal);",
    `row.querySelector('.cart-inc').addEventListener('click', async () => {
              const entry = bag[idx];
              if (entry.cartItemId) {
                const cart = await window.ObverseAPI.updateCartItem(entry.cartItemId, entry.qty + 1);
                bag = (cart.items || []).map(ci => ({ cartItemId: ci.id, item: { id: ci.product_id, name: ci.name, price: ci.price_usd, color: ci.color, productImage: ci.image_path, caption: ci.caption, alt_text: ci.alt_text }, look: { id: ci.look_id, collab: ci.collab, season: ci.season }, size: ci.size, qty: ci.qty }));
              }
              renderCart();
            });
            row.querySelector('.cart-dec').addEventListener('click', async () => {
              const entry = bag[idx];
              if (entry.cartItemId) {
                const cart = await window.ObverseAPI.updateCartItem(entry.cartItemId, entry.qty - 1);
                bag = (cart.items || []).map(ci => ({ cartItemId: ci.id, item: { id: ci.product_id, name: ci.name, price: ci.price_usd, color: ci.color, productImage: ci.image_path, caption: ci.caption, alt_text: ci.alt_text }, look: { id: ci.look_id, collab: ci.collab, season: ci.season }, size: ci.size, qty: ci.qty }));
              }
              renderCart();
            });
            row.querySelector('.cart-remove').addEventListener('click', async () => {
              const entry = bag[idx];
              if (entry.cartItemId) {
                const cart = await window.ObverseAPI.removeCartItem(entry.cartItemId);
                bag = (cart.items || []).map(ci => ({ cartItemId: ci.id, item: { id: ci.product_id, name: ci.name, price: ci.price_usd, color: ci.color, productImage: ci.image_path, caption: ci.caption, alt_text: ci.alt_text }, look: { id: ci.look_id, collab: ci.collab, season: ci.season }, size: ci.size, qty: ci.qty }));
              }
              renderCart();
            });
          });
        }

        document.getElementById('summarySubtotal').textContent = formatPrice(subtotal);`
  );

  html = replaceBlock(
    html,
    'function completeOrder() {',
    "document.getElementById('btnPlaceOrder').addEventListener('click', () => {",
    `async function completeOrder() {
        if (bag.length === 0) return;
        const first = document.getElementById('inputFirst').value.trim() || 'Soren';
        const last = document.getElementById('inputLast').value.trim() || 'Lindqvist';
        const email = document.getElementById('inputEmail').value.trim() || 'soren.k@obverse.studio';
        const addr = document.getElementById('inputAddress').value.trim() || '412 Mercer Street, Suite 4B';
        const city = document.getElementById('inputCity').value.trim() || 'New York';
        const postal = document.getElementById('inputPostal').value.trim() || '10013';

        try {
          const { order } = await window.ObverseAPI.submitCheckout({
            customerName: \`\${first} \${last}\`.trim(),
            customerEmail: email,
            shippingAddress: \`\${addr}, \${city} \${postal}\`,
            currency,
            shippingTier,
            promoCode: promoApplied ? 'OBV10' : '',
            items: bag.map(e => ({ productId: e.item.id, size: e.size, qty: e.qty }))
          });

          const orderIdEl = document.getElementById('confirmOrderNumber');
          if (orderIdEl) orderIdEl.textContent = '#' + order.order_number;
          document.getElementById('confirmName').textContent = first;
          document.getElementById('confirmEmail').textContent = email;
          document.getElementById('confirmAddress').textContent = order.shipping_address;
          document.getElementById('confirmCourier').textContent = order.courier;
          document.getElementById('confirmTotal').textContent = formatPrice(order.total_usd);

          document.getElementById('confirmItemsList').innerHTML = order.items.map(oi => \`
            <div class="py-3.5 flex items-center justify-between gap-4">
              <div class="flex items-center gap-3.5">
                <div class="w-12 h-14 bg-surface border border-outline-variant overflow-hidden shrink-0">
                  <img src="\${oi.image_path}" alt="\${oi.title}" title="\${oi.caption}" class="w-full h-full object-cover look-crop" />
                </div>
                <div>
                  <span class="block font-title text-body-md font-medium">\${oi.title}</span>
                  <span class="block font-body text-body-sm text-on-surface-variant">Size \${oi.size} · Qty \${oi.qty}</span>
                </div>
              </div>
              <span class="font-label text-label-md text-on-surface tabular-nums">\${formatPrice(oi.unit_price_usd * oi.qty)}</span>
            </div>
          \`).join('');

          bag = [];
          document.getElementById('bagCount').textContent = '0';
          document.getElementById('checkoutView').classList.add('hidden');
          document.getElementById('confirmationView').classList.remove('hidden');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
          alert(err.message || 'Checkout failed');
        }
      }

      document.getElementById('btnPlaceOrder').addEventListener('click', () => {`
  );

  html = replaceBlock(
    html,
    'loadInitialState();\n      renderCart();',
    'loadInitialState();\n      renderCart();',
    `(async function initCheckout() {
        await loadInitialState();
        renderCart();
      })();`
  );

  fs.writeFileSync(path.join(PUBLIC, 'checkout.html'), html, 'utf8');
  console.log('Wired public/checkout.html');
}

function wireOrders() {
  let html = fs.readFileSync(path.join(STITCH, 'obverse_archive_account_orders', 'code.html'), 'utf8');
  html = applyCommonReplacements(html);

  html = replaceBlock(
    html,
    'const CATALOG = [',
    'const CURRENCIES = {',
    `let CATALOG = [];
      let DEFAULT_ORDERS = [];

      const CURRENCIES = {`
  );

  html = replaceBlock(
    html,
    'function loadState() {',
    'function saveBagAndWishlist() {',
    `async function loadState() {
        try {
          const c = localStorage.getItem('obverse_currency');
          if (c && CURRENCIES[c]) currency = c;
          wishlist = JSON.parse(localStorage.getItem('obverse_wishlist') || '[]');
          const [prodRes, ordersRes, cartRes] = await Promise.all([
            window.ObverseAPI.fetchProducts(),
            window.ObverseAPI.fetchOrders(),
            window.ObverseAPI.fetchCart()
          ]);
          CATALOG = prodRes.products || [];
          orders = (ordersRes.orders || []).map(o => ({
            id: o.order_number,
            date: new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
            status: o.status,
            courier: o.courier,
            step: o.step,
            total_usd: o.total_usd,
            items: (o.items || []).map(oi => ({
              id: oi.product_id,
              name: oi.title,
              caption: oi.caption,
              price: oi.unit_price_usd,
              productImage: oi.image_path,
              size: oi.size,
              qty: oi.qty,
              collab: oi.collab || 'OBVERSE',
              color: oi.color || ''
            }))
          }));
          bag = (cartRes.items || []).map(ci => ({ id: ci.product_id, lookId: ci.look_id, size: ci.size, qty: ci.qty }));
        } catch (e) {
          console.error('Failed to load orders:', e);
        }
        document.getElementById('currencyLabel').textContent = currency;
        document.getElementById('bagCount').textContent = bag.reduce((s, b) => s + (b.qty || 1), 0);
        document.getElementById('statOrders').textContent = orders.length;
        document.getElementById('statSaved').textContent = wishlist.length;
      }

      function saveBagAndWishlist() {`
  );

  html = replaceBlock(
    html,
    'const resolved = order.items.map(oi => {',
    'const totalUsd = resolved.reduce((s, r) => s + r.price * r.qty, 0);',
    `const resolved = order.items.map(oi => ({
            ...oi,
            size: oi.size || 'M',
            qty: oi.qty || 1
          }));
          const totalUsd = resolved.reduce((s, r) => s + r.price * r.qty, 0);`
  );

  html = replaceBlock(
    html,
    'loadState();\n      renderOrders();',
    'loadState();\n      renderOrders();',
    `(async function initOrders() {
        await loadState();
        renderOrders();
      })();`
  );

  fs.writeFileSync(path.join(PUBLIC, 'orders.html'), html, 'utf8');
  console.log('Wired public/orders.html');
}

function validateJsSyntax() {
  for (const file of ['lookbook.html', 'catalog.html', 'checkout.html', 'orders.html']) {
    const html = fs.readFileSync(path.join(PUBLIC, file), 'utf8');
    const m = html.match(/<script data-stitch-original-script=[^>]*>([\s\S]*?)<\/script>/);
    if (!m) throw new Error(`Missing script in ${file}`);
    new vm.Script(m[1]);
    console.log(`Syntax OK: public/${file}`);
  }
}

fs.mkdirSync(PUBLIC, { recursive: true });
wireLookbook();
wireCatalog();
wireCheckout();
wireOrders();
validateJsSyntax();

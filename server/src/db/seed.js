// Datos de ejemplo para demostrar la aplicación.
//   node src/db/seed.js --if-empty   siembra solo si no hay usuarios (lo usa npm run dev)
//   node src/db/seed.js --reset      borra todo y vuelve a sembrar
import bcrypt from 'bcryptjs';
import { config } from '../config/env.js';
import db from './connection.js';
import { initSchema } from './init.js';

const RESET = process.argv.includes('--reset');

initSchema();

const userCount = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
if (userCount > 0 && !RESET) {
  console.log('La base de datos ya tiene datos. Usa --reset para volver a sembrar.');
  process.exit(0);
}

// ------------------------------------------------------------------ datos
const USERS = [
  { key: 'seller', email: 'vendedor@sevillaflamenca.es', password: 'Vendedor123!', name: 'Taller Sevilla Flamenca', phone: '954000111', role: 'seller' },
  { key: 'buyer1', email: 'comprador@sevillaflamenca.es', password: 'Comprador123!', name: 'Carmen Ruiz', phone: '600111222', role: 'buyer' },
  { key: 'buyer2', email: 'lola@sevillaflamenca.es', password: 'Comprador123!', name: 'Lola Santos', phone: '600333444', role: 'buyer' },
];

const CATEGORIES = [
  { name: 'Trajes de flamenca', slug: 'trajes-de-flamenca', description: 'Trajes con volantes para feria, romería y espectáculo.' },
  { name: 'Mantones y chales', slug: 'mantones-y-chales', description: 'Mantones de Manila y mantoncillos bordados.' },
  { name: 'Flores y peinetas', slug: 'flores-y-peinetas', description: 'Flores gitanas y peinetas para el pelo.' },
  { name: 'Pendientes y collares', slug: 'pendientes-y-collares', description: 'Bisutería flamenca de aire clásico.' },
  { name: 'Abanicos y otros', slug: 'abanicos-y-otros', description: 'Abanicos, bolsos y otros complementos.' },
];

const TALLAS_TRAJE = (stocks) => Object.fromEntries(['34', '36', '38', '40', '42', '44'].map((t, i) => [t, stocks[i]]));
const UNICA = (stock) => ({ Única: stock });

// `slug` coincide con el nombre del archivo en client/public/images/products/<slug>.jpg
const PRODUCTS = [
  { slug: 'Vestido-Albahaca', cat: 'trajes-de-flamenca', name: 'Traje Albahaca', price: 18900, color: 'Rojo', desc: 'Traje de flamenca rojo con lunares blancos y tres volantes. Tejido ligero ideal para la feria.', sizes: TALLAS_TRAJE([2, 4, 5, 4, 3, 1]) },
  { slug: 'Vestido-Azahar', cat: 'trajes-de-flamenca', name: 'Traje Azahar', price: 21500, color: 'Verde esmeralda', desc: 'Traje verde esmeralda con mangas de volante y espalda abierta.', sizes: TALLAS_TRAJE([1, 3, 4, 3, 2, 0]) },
  { slug: 'Vestido-BataRocio', cat: 'trajes-de-flamenca', name: 'Traje Bata Rocío', price: 17500, color: 'Azul marino', desc: 'Azul marino con lunares blancos, cuerpo ajustado y falda de vuelo.', sizes: TALLAS_TRAJE([0, 2, 3, 3, 2, 1]) },
  { slug: 'Vestido-Candela', cat: 'trajes-de-flamenca', name: 'Traje Candela', price: 19900, color: 'Amarillo albero', desc: 'Color albero con volantes escalonados y detalles en encaje.', sizes: TALLAS_TRAJE([2, 2, 3, 2, 1, 1]) },
  { slug: 'Vestido-Buleria', cat: 'trajes-de-flamenca', name: 'Traje Bulería', price: 22900, color: 'Fucsia', desc: 'Fucsia intenso con falda de cola y mangas de farol.', sizes: TALLAS_TRAJE([1, 2, 2, 2, 2, 0]) },
  { slug: 'Vestido-CarmenDoble', cat: 'trajes-de-flamenca', name: 'Traje Carmen Doble', price: 24900, color: 'Blanco', desc: 'Blanco roto con encaje y bordados, pensado para romería.', sizes: TALLAS_TRAJE([0, 1, 2, 2, 1, 1]) },
  { slug: 'manton-alhambra', cat: 'mantones-y-chales', name: 'Mantón de Manila Alhambra', price: 12900, color: 'Rojo', desc: 'Mantón de seda con bordados florales y flecos largos.', sizes: UNICA(6) },
  { slug: 'manton-sevilla', cat: 'mantones-y-chales', name: 'Mantón Sevilla', price: 9900, color: 'Negro', desc: 'Mantón negro con flecos, clásico y versátil.', sizes: UNICA(8) },
  { slug: 'manton-granada', cat: 'mantones-y-chales', name: 'Mantón Granada', price: 13900, color: 'Crudo', desc: 'Mantón crudo con bordado a juego y flecos.', sizes: UNICA(4) },
  { slug: 'flor-gitana', cat: 'flores-y-peinetas', name: 'Flor gitana roja grande', price: 1800, color: 'Rojo', desc: 'Flor de tela grande con pinza para el pelo.', sizes: UNICA(25) },
  { slug: 'peineta-carey', cat: 'flores-y-peinetas', name: 'Peineta de carey', price: 3400, color: 'Carey', desc: 'Peineta ligera de acabado carey.', sizes: UNICA(12) },
  { slug: 'pendientes-aro', cat: 'pendientes-y-collares', name: 'Pendientes de aro dorados', price: 2200, color: 'Dorado', desc: 'Aros grandes dorados, muy ligeros.', sizes: UNICA(20) },
  { slug: 'pendientes-lunares', cat: 'pendientes-y-collares', name: 'Pendientes de lunares rojos', price: 1600, color: 'Rojo', desc: 'Pendientes de tela con lunares a juego con el traje.', sizes: UNICA(18) },
  { slug: 'abanico-varillas', cat: 'abanicos-y-otros', name: 'Abanico de varillas pintado', price: 2400, color: 'Multicolor', desc: 'Abanico de madera pintado a mano.', sizes: UNICA(15) },
  { slug: 'bolso-capazo', cat: 'abanicos-y-otros', name: 'Bolso capazo de esparto', price: 3800, color: 'Natural', desc: 'Capazo de esparto con asas y forro interior.', sizes: UNICA(9) },
];

// Pedidos de ejemplo (usan slug + talla). Los totales se calculan en el seed igual que en el checkout.
const ORDERS = [
  { buyer: 'buyer1', status: 'entregada', date: '2026-11-02 10:15:00', country: 'ES', city: 'Sevilla', zip: '41001', address: 'Calle Sierpes 12', items: [['Vestido-Albahaca', '38', 1], ['pendientes-aro', 'Única', 1]] },
  { buyer: 'buyer2', status: 'enviada', date: '2026-11-20 18:40:00', country: 'PT', city: 'Lisboa', zip: '1000-001', address: 'Rua Augusta 45', items: [['manton-alhambra', 'Única', 1], ['flor-gitana', 'Única', 1]] },
  { buyer: 'buyer1', status: 'pendiente', date: '2026-12-01 09:05:00', country: 'ES', city: 'Sevilla', zip: '41001', address: 'Calle Sierpes 12', items: [['Vestido-Candela', '40', 1]] },
  { buyer: 'buyer2', status: 'entregada', date: '2026-10-15 12:30:00', country: 'ES', city: 'Cádiz', zip: '11001', address: 'Plaza de España 3', items: [['Vestido-Azahar', '36', 1], ['peineta-carey', 'Única', 1]] },
];

// Reseñas: solo de quien compró el producto (coherente con la regla de negocio).
const REVIEWS = [
  ['buyer1', 'Vestido-Buleria', 5, 'Precioso, el tejido cae muy bien y la talla es exacta.'],
  ['buyer1', 'pendientes-aro', 4, 'Ligeros y bonitos.'],
  ['buyer2', 'Vestido-Candela', 5, 'El verde es aún más bonito en persona.'],
  ['buyer2', 'peineta-carey', 4, 'Buena calidad por el precio.'],
  ['buyer2', 'manton-alhambra', 5, 'Bordado impecable.'],
];

const FAVORITES = [
  ['buyer1', 'Vestido-Albahaca'], ['buyer1', 'manton-sevilla'], ['buyer1', 'abanico-varillas'],
  ['buyer2', 'Vestido-Buleria'], ['buyer2', 'Vestido-CarmenDoble'],
];

// ------------------------------------------------------------------ siembra
const seed = db.transaction(() => {
  if (RESET) {
    // Orden inverso a las dependencias (hijas primero).
    for (const table of ['favorites', 'reviews', 'order_items', 'orders', 'product_variants', 'products', 'categories', 'users']) {
      db.prepare(`DELETE FROM ${table}`).run();
    }
    db.prepare('DELETE FROM sqlite_sequence').run(); // reinicia los AUTOINCREMENT
  }

  const userId = {};
  const insertUser = db.prepare(
    'INSERT INTO users (email, password_hash, name, phone, role) VALUES (?, ?, ?, ?, ?)',
  );
  for (const u of USERS) {
    const hash = bcrypt.hashSync(u.password, config.bcryptRounds);
    userId[u.key] = insertUser.run(u.email, hash, u.name, u.phone, u.role).lastInsertRowid;
  }

  const categoryId = {};
  const insertCategory = db.prepare(
    'INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)',
  );
  for (const c of CATEGORIES) {
    categoryId[c.slug] = insertCategory.run(c.name, c.slug, c.description, `/images/categories/${c.slug}.jpg`).lastInsertRowid;
  }

  const product = {}; // slug -> { id, name, price }
  const variant = {}; // `${slug}|${talla}` -> id
  const insertProduct = db.prepare(
    `INSERT INTO products (seller_id, category_id, name, description, price_cents, color, image)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertVariant = db.prepare(
    'INSERT INTO product_variants (product_id, size, stock) VALUES (?, ?, ?)',
  );
  for (const p of PRODUCTS) {
    const id = insertProduct.run(userId.seller, categoryId[p.cat], p.name, p.desc, p.price, p.color, `/images/products/${p.slug}.jpg`).lastInsertRowid;
    product[p.slug] = { id, name: p.name, price: p.price };
    for (const [size, stock] of Object.entries(p.sizes)) {
      variant[`${p.slug}|${size}`] = insertVariant.run(id, size, stock).lastInsertRowid;
    }
  }

  const insertOrder = db.prepare(
    `INSERT INTO orders (buyer_id, status, shipping_name, shipping_address, shipping_city,
       shipping_postal_code, shipping_country, shipping_phone, subtotal_cents, shipping_cents,
       total_cents, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertItem = db.prepare(
    `INSERT INTO order_items (order_id, product_id, variant_id, product_name, size, unit_price_cents, quantity)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  const buyerInfo = Object.fromEntries(USERS.map((u) => [u.key, u]));
  for (const o of ORDERS) {
    const subtotal = o.items.reduce((sum, [slug, , qty]) => sum + product[slug].price * qty, 0);
    const shipping = config.shippingCents[o.country];
    const buyer = buyerInfo[o.buyer];
    const orderId = insertOrder.run(
      userId[o.buyer], o.status, buyer.name, o.address, o.city, o.zip, o.country, buyer.phone,
      subtotal, shipping, subtotal + shipping, o.date,
    ).lastInsertRowid;
    for (const [slug, size, qty] of o.items) {
      insertItem.run(orderId, product[slug].id, variant[`${slug}|${size}`], product[slug].name, size, product[slug].price, qty);
    }
  }

  const insertReview = db.prepare(
    'INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
  );
  for (const [buyer, slug, rating, comment] of REVIEWS) {
    insertReview.run(product[slug].id, userId[buyer], rating, comment);
  }

  const insertFavorite = db.prepare('INSERT INTO favorites (user_id, product_id) VALUES (?, ?)');
  for (const [buyer, slug] of FAVORITES) {
    insertFavorite.run(userId[buyer], product[slug].id);
  }
});

seed();
console.log('Base de datos sembrada: 3 usuarios, 5 categorías, 15 productos, 4 pedidos.');

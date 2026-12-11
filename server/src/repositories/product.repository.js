// Acceso a datos de productos. Único sitio con SQL de la tabla products.
import db from '../db/connection.js';

// Orden permitido. Es una LISTA BLANCA: el texto que llega del usuario solo sirve de clave
// (ya validada por zod), y lo que se pega en el SQL es SIEMPRE uno de estos literales.
const SORTS = {
  newest: 'p.created_at DESC, p.id DESC',
  oldest: 'p.created_at ASC, p.id ASC',
  price_asc: 'p.price_cents ASC, p.id ASC',
  price_desc: 'p.price_cents DESC, p.id ASC',
};

// Consulta base: producto + categoría + vendedor + media de valoraciones + stock total.
const SELECT_BASE = `
  SELECT p.id, p.name, p.description, p.price_cents AS priceCents, p.color, p.image,
         p.is_active AS isActive, p.created_at AS createdAt, p.seller_id AS sellerId,
         c.id AS categoryId, c.name AS categoryName, c.slug AS categorySlug,
         u.name AS sellerName,
         ROUND(r.avgRating, 1) AS avgRating,
         COALESCE(r.reviewCount, 0) AS reviewCount,
         (SELECT COALESCE(SUM(v.stock), 0) FROM product_variants v WHERE v.product_id = p.id) AS totalStock
  FROM products p
  JOIN categories c ON c.id = p.category_id
  JOIN users u ON u.id = p.seller_id
  LEFT JOIN (
    SELECT product_id, AVG(rating) AS avgRating, COUNT(*) AS reviewCount
    FROM reviews GROUP BY product_id
  ) r ON r.product_id = p.id`;

// Convierte la fila plana de SQL en un objeto con la forma que devuelve la API.
function toProduct(row) {
  if (!row) return undefined;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    priceCents: row.priceCents,
    color: row.color,
    image: row.image,
    isActive: Boolean(row.isActive),
    createdAt: row.createdAt,
    category: { id: row.categoryId, name: row.categoryName, slug: row.categorySlug },
    seller: { id: row.sellerId, name: row.sellerName },
    avgRating: row.avgRating, // null si aún no tiene reseñas
    reviewCount: row.reviewCount,
    totalStock: row.totalStock,
  };
}

// Escapa % y _ para que se busquen como texto normal dentro de un LIKE.
const escapeLike = (text) => text.replace(/[\\%_]/g, '\\$&');

// Listado público: solo productos activos, con filtros, orden y paginación.
export function search({ search: text, categoryId, sort, limit, offset }) {
  const where = ['p.is_active = 1'];
  const params = [];

  if (categoryId) {
    where.push('p.category_id = ?');
    params.push(categoryId);
  }
  if (text) {
    where.push("(p.name LIKE ? ESCAPE '\\' OR p.description LIKE ? ESCAPE '\\')");
    const like = `%${escapeLike(text)}%`;
    params.push(like, like);
  }
  const whereSql = where.join(' AND ');

  const { total } = db.prepare(`SELECT COUNT(*) AS total FROM products p WHERE ${whereSql}`).get(...params);
  const rows = db
    .prepare(`${SELECT_BASE} WHERE ${whereSql} ORDER BY ${SORTS[sort]} LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  return { items: rows.map(toProduct), total };
}

export function findById(id) {
  return toProduct(db.prepare(`${SELECT_BASE} WHERE p.id = ?`).get(id));
}

// Productos activos que un usuario tiene en favoritos, del más reciente al más antiguo.
export function findFavorites(userId) {
  return db
    .prepare(
      `${SELECT_BASE}
       JOIN favorites f ON f.product_id = p.id
       WHERE f.user_id = ? AND p.is_active = 1
       ORDER BY f.created_at DESC, p.id DESC`,
    )
    .all(userId)
    .map(toProduct);
}

// Todos los productos de un vendedor (activos e inactivos).
export function findBySeller(sellerId) {
  return db
    .prepare(`${SELECT_BASE} WHERE p.seller_id = ? ORDER BY p.created_at DESC, p.id DESC`)
    .all(sellerId)
    .map(toProduct);
}

export function insert({ sellerId, categoryId, name, description, priceCents, color, image, isActive }) {
  const result = db
    .prepare(
      `INSERT INTO products (seller_id, category_id, name, description, price_cents, color, image, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(sellerId, categoryId, name, description, priceCents, color ?? null, image ?? null, isActive ? 1 : 0);
  return Number(result.lastInsertRowid);
}

export function update(id, { categoryId, name, description, priceCents, color, image, isActive }) {
  db.prepare(
    `UPDATE products
     SET category_id = ?, name = ?, description = ?, price_cents = ?, color = ?, image = ?, is_active = ?
     WHERE id = ?`,
  ).run(categoryId, name, description, priceCents, color ?? null, image ?? null, isActive ? 1 : 0, id);
}

export function setActive(id, isActive) {
  db.prepare('UPDATE products SET is_active = ? WHERE id = ?').run(isActive ? 1 : 0, id);
}

// Borrado real. Las tallas, reseñas y favoritos se borran solos (ON DELETE CASCADE).
export function remove(id) {
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
}

export function hasOrders(id) {
  return Boolean(db.prepare('SELECT 1 FROM order_items WHERE product_id = ? LIMIT 1').get(id));
}

// Ejecuta varias operaciones como una sola: o se aplican todas o no se aplica ninguna.
export function inTransaction(fn) {
  return db.transaction(fn)();
}

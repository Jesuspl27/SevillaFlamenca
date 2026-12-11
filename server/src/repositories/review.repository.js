// Acceso a datos de reseñas. Único sitio con SQL de la tabla reviews.
import db from '../db/connection.js';

const SELECT_REVIEW = `
  SELECT r.id, r.product_id AS productId, r.rating, r.comment, r.created_at AS createdAt,
         u.id AS authorId, u.name AS authorName
  FROM reviews r
  JOIN users u ON u.id = r.user_id`;

function toReview(row) {
  if (!row) return undefined;
  return {
    id: row.id,
    productId: row.productId,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.createdAt,
    author: { id: row.authorId, name: row.authorName },
  };
}

export function findByProduct(productId) {
  return db
    .prepare(`${SELECT_REVIEW} WHERE r.product_id = ? ORDER BY r.created_at DESC, r.id DESC`)
    .all(productId)
    .map(toReview);
}

export function findById(id) {
  return toReview(db.prepare(`${SELECT_REVIEW} WHERE r.id = ?`).get(id));
}

export function findByUserAndProduct(userId, productId) {
  return toReview(
    db.prepare(`${SELECT_REVIEW} WHERE r.user_id = ? AND r.product_id = ?`).get(userId, productId),
  );
}

// Media (con 1 decimal) y número de reseñas. La media es null si aún no hay ninguna.
export function getStats(productId) {
  const row = db
    .prepare('SELECT ROUND(AVG(rating), 1) AS avgRating, COUNT(*) AS reviewCount FROM reviews WHERE product_id = ?')
    .get(productId);
  return { avgRating: row.avgRating, reviewCount: row.reviewCount };
}

export function create({ productId, userId, rating, comment }) {
  const result = db
    .prepare('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)')
    .run(productId, userId, rating, comment ?? null);
  return findById(Number(result.lastInsertRowid));
}

export function remove(id) {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
}

// ¿Ha comprado este usuario el producto alguna vez? (tiene un pedido con él)
export function userBoughtProduct(userId, productId) {
  return Boolean(
    db
      .prepare(
        `SELECT 1 FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE o.buyer_id = ? AND oi.product_id = ? LIMIT 1`,
      )
      .get(userId, productId),
  );
}

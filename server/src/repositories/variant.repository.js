// Acceso a datos de las variantes de producto (una fila por talla, con su stock).
import db from '../db/connection.js';

export function findByProduct(productId) {
  return db
    .prepare('SELECT id, size, stock FROM product_variants WHERE product_id = ? ORDER BY id')
    .all(productId);
}

// Varias listas de tallas de una vez. Los "?" generados dependen solo del NÚMERO de ids;
// los valores siguen yendo como parámetros, nunca concatenados.
export function findByProductIds(productIds) {
  if (productIds.length === 0) return [];
  const placeholders = productIds.map(() => '?').join(', ');
  return db
    .prepare(
      `SELECT id, product_id AS productId, size, stock
       FROM product_variants WHERE product_id IN (${placeholders}) ORDER BY id`,
    )
    .all(...productIds);
}

// Talla + datos del producto al que pertenece (para el carrito y el checkout).
export function findDetailById(id) {
  return db
    .prepare(
      `SELECT v.id AS variantId, v.size, v.stock,
              p.id AS productId, p.name, p.price_cents AS priceCents, p.image,
              p.is_active AS isActive
       FROM product_variants v
       JOIN products p ON p.id = v.product_id
       WHERE v.id = ?`,
    )
    .get(id);
}

// Descuenta stock SOLO si queda suficiente. La condición "stock >= ?" y el UPDATE ocurren
// en una única sentencia, así dos compras a la vez no pueden dejar el stock en negativo.
// Devuelve true si se pudo descontar y false si no había stock suficiente.
export function decrementStock(id, quantity) {
  const result = db
    .prepare('UPDATE product_variants SET stock = stock - ? WHERE id = ? AND stock >= ?')
    .run(quantity, id, quantity);
  return result.changes === 1;
}

// Crea la talla o, si ya existía para ese producto, actualiza su stock.
export function upsert(productId, size, stock) {
  db.prepare(
    `INSERT INTO product_variants (product_id, size, stock) VALUES (?, ?, ?)
     ON CONFLICT (product_id, size) DO UPDATE SET stock = excluded.stock`,
  ).run(productId, size, stock);
}

export function setStock(id, stock) {
  db.prepare('UPDATE product_variants SET stock = ? WHERE id = ?').run(stock, id);
}

export function remove(id) {
  db.prepare('DELETE FROM product_variants WHERE id = ?').run(id);
}

// ¿Aparece esta talla en algún pedido? Si sí, no se puede borrar (clave foránea).
export function isReferenced(id) {
  return Boolean(db.prepare('SELECT 1 FROM order_items WHERE variant_id = ? LIMIT 1').get(id));
}

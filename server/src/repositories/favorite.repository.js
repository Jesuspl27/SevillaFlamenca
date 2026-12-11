// Acceso a datos de favoritos (tabla favorites, clave primaria compuesta user_id + product_id).
import db from '../db/connection.js';

// INSERT OR IGNORE hace la operación idempotente: añadir dos veces el mismo favorito no falla.
export function add(userId, productId) {
  db.prepare('INSERT OR IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)').run(userId, productId);
}

export function remove(userId, productId) {
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND product_id = ?').run(userId, productId);
}

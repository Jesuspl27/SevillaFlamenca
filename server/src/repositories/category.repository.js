// Acceso a datos de categorías.
import db from '../db/connection.js';

// Incluye cuántos productos activos tiene cada categoría (útil para la interfaz).
export function findAll() {
  return db
    .prepare(
      `SELECT c.id, c.name, c.slug, c.description, c.image,
              (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) AS productCount
       FROM categories c
       ORDER BY c.id`,
    )
    .all();
}

export function findById(id) {
  return db.prepare('SELECT id, name, slug FROM categories WHERE id = ?').get(id);
}

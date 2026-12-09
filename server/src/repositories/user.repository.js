// Acceso a datos de usuarios. Único sitio con SQL de la tabla users.
// Las consultas se preparan DENTRO de cada función (no al cargar el módulo)
// para que funcionen aunque las tablas se creen justo al arrancar.
import db from '../db/connection.js';

// Columnas "públicas": nunca incluyen password_hash.
const PUBLIC_COLUMNS = 'id, email, name, phone, role, created_at AS createdAt';

export function findById(id) {
  return db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`).get(id);
}

export function findByEmail(email) {
  return db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE email = ?`).get(email);
}

// Versiones CON hash, solo para comprobar contraseñas dentro de los services.
export function findAuthByEmail(email) {
  return db
    .prepare(`SELECT ${PUBLIC_COLUMNS}, password_hash AS passwordHash FROM users WHERE email = ?`)
    .get(email);
}

export function findAuthById(id) {
  return db
    .prepare(`SELECT ${PUBLIC_COLUMNS}, password_hash AS passwordHash FROM users WHERE id = ?`)
    .get(id);
}

export function create({ email, passwordHash, name, role }) {
  const result = db
    .prepare('INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)')
    .run(email, passwordHash, name, role);
  return findById(result.lastInsertRowid);
}

export function updateProfile(id, { name, phone }) {
  db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?').run(name, phone, id);
  return findById(id);
}

export function updatePassword(id, passwordHash) {
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, id);
}

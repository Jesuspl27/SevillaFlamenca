// Conexión única a SQLite. Todos los repositories importan `db` desde aquí.
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config/env.js';

// Crea la carpeta data/ si no existe (el .db no se sube a git).
fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });

const db = new Database(config.dbPath);

// SQLite NO aplica las claves foráneas por defecto: hay que activarlas en cada conexión.
db.pragma('foreign_keys = ON');
// WAL mejora la concurrencia de lecturas y escrituras.
db.pragma('journal_mode = WAL');

export default db;

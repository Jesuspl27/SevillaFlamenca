// Crea las tablas ejecutando schema.sql. Es seguro llamarlo varias veces
// porque el esquema usa CREATE TABLE IF NOT EXISTS.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import db from './connection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function initSchema() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(sql);
}

// Si ejecutas `node src/db/init.js` directamente (npm run db:init), crea el esquema.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  initSchema();
  console.log('Esquema creado en la base de datos.');
}

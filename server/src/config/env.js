// Configuración del servidor: lee las variables de entorno (.env) una sola vez
// y las exporta ya convertidas al tipo correcto. El resto del código importa
// `config` y nunca toca process.env directamente.
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Carpeta /server (dos niveles por encima de este archivo: src/config/env.js)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const serverRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(serverRoot, '.env') });

if (!process.env.JWT_SECRET) {
  // Fallar pronto y con un mensaje claro es mejor que arrancar sin seguridad.
  throw new Error(
    'Falta JWT_SECRET. Copia server/.env.example a server/.env y rellena los valores.',
  );
}

const toInt = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? fallback : n;
};

export const config = {
  env: process.env.NODE_ENV ?? 'development',
  port: toInt(process.env.PORT, 3000),
  // La ruta de la BD es relativa a /server, no al directorio desde donde se lance node.
  dbPath: path.resolve(serverRoot, process.env.DB_PATH ?? './data/flamenca.db'),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '2h',
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  bcryptRounds: toInt(process.env.BCRYPT_ROUNDS, 10),
  // Gastos de envío en céntimos, por país.
  shippingCents: {
    ES: toInt(process.env.SHIPPING_ES_CENTS, 590),
    PT: toInt(process.env.SHIPPING_PT_CENTS, 890),
  },
};

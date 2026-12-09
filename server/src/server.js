// Punto de entrada del backend: asegura que existe el esquema y abre el puerto.
import app from './app.js';
import { config } from './config/env.js';
import { initSchema } from './db/init.js';

initSchema(); // CREATE TABLE IF NOT EXISTS: no borra nada si ya existe

app.listen(config.port, () => {
  console.log(`API de Sevilla Flamenca escuchando en http://localhost:${config.port}/api`);
});

// Se ejecuta automáticamente tras "npm install" (ver "postinstall" en package.json).
// Crea server/.env a partir de server/.env.example si todavía no existe, para que el proyecto
// arranque en una máquina limpia con solo "npm install" y "npm run dev".
// server/.env está en .gitignore: nunca se sube al repositorio.
const fs = require('node:fs');
const path = require('node:path');

const serverDir = path.join(__dirname, '..', 'server');
const envFile = path.join(serverDir, '.env');
const exampleFile = path.join(serverDir, '.env.example');

if (!fs.existsSync(envFile) && fs.existsSync(exampleFile)) {
  fs.copyFileSync(exampleFile, envFile);
  console.log('Creado server/.env a partir de server/.env.example (cambia JWT_SECRET si lo despliegas).');
}

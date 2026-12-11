// Se ejecuta automáticamente tras "npm install" en la raíz (ver "postinstall" en package.json).
// 1) Crea server/.env a partir de server/.env.example si todavía no existe.
// 2) Instala las dependencias de server/ y client/.
// Así el proyecto arranca en una máquina limpia con solo "npm install" y "npm run dev".
// server/.env está en .gitignore: nunca se sube al repositorio.
//
// IMPORTANTE: los "npm install" hijos se lanzan con cwd propio (no con --prefix) y con la
// variable SF_SKIP_POSTINSTALL=1, para evitar que se vuelva a disparar este mismo script
// de forma recursiva.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

if (process.env.SF_SKIP_POSTINSTALL) process.exit(0);

const rootDir = path.join(__dirname, '..');
const serverDir = path.join(rootDir, 'server');
const clientDir = path.join(rootDir, 'client');

// 1) server/.env
const envFile = path.join(serverDir, '.env');
const exampleFile = path.join(serverDir, '.env.example');
if (!fs.existsSync(envFile) && fs.existsSync(exampleFile)) {
  fs.copyFileSync(exampleFile, envFile);
  console.log('Creado server/.env a partir de server/.env.example (cambia JWT_SECRET si lo despliegas).');
}

// 2) dependencias de server y client
function npmInstall(dir) {
  const name = path.basename(dir);
  console.log(`\n> Instalando dependencias de ${name}/ ...`);
  const env = { ...process.env, SF_SKIP_POSTINSTALL: '1' };
  // Se usa el mismo node y el mismo npm que está ejecutando esto (evita problemas de PATH en Windows).
  const npmCli = process.env.npm_execpath;
  const result = npmCli
    ? spawnSync(process.execPath, [npmCli, 'install'], { cwd: dir, stdio: 'inherit', env })
    : spawnSync('npm', ['install'], { cwd: dir, stdio: 'inherit', env, shell: true });
  if (result.status !== 0) {
    console.error(`\nFallo al instalar las dependencias de ${name}/ (código ${result.status}).`);
    process.exit(result.status || 1);
  }
}

npmInstall(serverDir);
npmInstall(clientDir);

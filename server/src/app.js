// Crea y configura la aplicación Express. NO arranca el servidor (eso lo hace server.js),
// así la app se puede importar desde tests sin abrir ningún puerto.
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import routes from './routes/index.js';

const app = express();

app.use(helmet()); // cabeceras HTTP de seguridad
app.use(cors({ origin: config.clientOrigin })); // solo el frontend puede llamar a la API
app.use(express.json({ limit: '100kb' })); // limita el tamaño del cuerpo

app.use('/api', routes);

// El orden importa: primero las rutas, luego el 404 y por último el manejo de errores.
app.use(notFound);
app.use(errorHandler);

export default app;

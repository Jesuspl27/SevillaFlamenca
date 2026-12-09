// Manejo centralizado de errores. Todas las respuestas de error tienen el mismo formato:
//   { "error": { "code": "...", "message": "...", "details": [...] } }
// Express reconoce un middleware de errores por tener EXACTAMENTE 4 parámetros.
import { AppError } from '../utils/AppError.js';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // 1. Errores que hemos lanzado nosotros a propósito.
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: { code: err.code, message: err.message, details: err.details },
    });
  }

  // 2. JSON mal formado en el cuerpo de la petición.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { code: 'JSON_INVALIDO', message: 'El cuerpo de la petición no es un JSON válido' },
    });
  }

  // 3. Cuerpo demasiado grande.
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: { code: 'CUERPO_DEMASIADO_GRANDE', message: 'La petición es demasiado grande' },
    });
  }

  // 4. Violación de UNIQUE en SQLite (por ejemplo, dos registros a la vez con el mismo email).
  if (typeof err.code === 'string' && err.code.startsWith('SQLITE_CONSTRAINT_UNIQUE')) {
    return res.status(409).json({
      error: { code: 'DUPLICADO', message: 'Ya existe un registro con esos datos' },
    });
  }

  // 5. Cualquier otro fallo: se registra en el servidor pero NO se enseña al cliente.
  console.error(err);
  return res.status(500).json({
    error: { code: 'ERROR_INTERNO', message: 'Ha ocurrido un error inesperado' },
  });
}

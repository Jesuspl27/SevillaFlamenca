// Última ruta de la cadena: si ninguna anterior respondió, es un 404.
import { notFound as notFoundError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(notFoundError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 'RUTA_NO_ENCONTRADA'));
}

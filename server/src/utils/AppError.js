// Error "esperado" de la aplicación: lleva el código HTTP y un código interno
// para que el frontend pueda reaccionar. El errorHandler lo convierte en JSON.
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Atajos para los casos más comunes (los services los lanzan con `throw`).
export const badRequest = (message = 'Petición no válida', details, code = 'PETICION_INVALIDA') =>
  new AppError(400, code, message, details);

export const unauthorized = (message = 'No autenticado', code = 'NO_AUTENTICADO') =>
  new AppError(401, code, message);

export const forbidden = (message = 'No tienes permiso para esto', code = 'PROHIBIDO') =>
  new AppError(403, code, message);

export const notFound = (message = 'Recurso no encontrado', code = 'NO_ENCONTRADO') =>
  new AppError(404, code, message);

export const conflict = (message = 'Conflicto con el estado actual', code = 'CONFLICTO') =>
  new AppError(409, code, message);

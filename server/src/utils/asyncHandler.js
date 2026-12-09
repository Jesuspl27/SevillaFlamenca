// Express 4 no captura los errores de funciones async por sí solo.
// Este envoltorio los pasa a next(), que los lleva al errorHandler.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

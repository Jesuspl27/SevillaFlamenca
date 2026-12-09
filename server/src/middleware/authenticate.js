// Exige un JWT válido en la cabecera "Authorization: Bearer <token>".
// Si es correcto, deja los datos en req.user para los siguientes middlewares.
import { unauthorized } from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';

export function authenticate(req, res, next) {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(unauthorized('Falta el token de autenticación'));
  }

  try {
    const payload = verifyToken(token);
    req.user = { id: Number(payload.sub), role: payload.role };
    return next();
  } catch {
    return next(unauthorized('Token inválido o caducado', 'TOKEN_INVALIDO'));
  }
}

// Autorización por rol. Se usa DESPUÉS de authenticate:
//   router.post('/', authenticate, requireRole('seller'), controller.create)
import { forbidden } from '../utils/AppError.js';

export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(forbidden('Tu perfil no puede realizar esta acción'));
    }
    return next();
  };

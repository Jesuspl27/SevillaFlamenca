// Firmar y verificar tokens JWT. Solo guardamos lo mínimo: id (sub) y rol.
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export function signToken(user) {
  return jwt.sign({ role: user.role }, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: config.jwtExpiresIn,
  });
}

// Lanza una excepción si el token es inválido o ha caducado.
export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}

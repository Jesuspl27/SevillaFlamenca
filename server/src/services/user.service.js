// Lógica de negocio del perfil del usuario autenticado.
import bcrypt from 'bcryptjs';
import { config } from '../config/env.js';
import * as userRepository from '../repositories/user.repository.js';
import { badRequest, notFound } from '../utils/AppError.js';

export function getProfile(userId) {
  const user = userRepository.findById(userId);
  if (!user) throw notFound('Usuario no encontrado');
  return user;
}

// Solo se cambian los campos enviados; el resto se queda como estaba.
export function updateProfile(userId, data) {
  const current = getProfile(userId);
  return userRepository.updateProfile(userId, {
    name: data.name ?? current.name,
    phone: data.phone !== undefined ? data.phone : current.phone,
  });
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const record = userRepository.findAuthById(userId);
  if (!record) throw notFound('Usuario no encontrado');

  const valid = await bcrypt.compare(currentPassword, record.passwordHash);
  if (!valid) {
    // 400 y no 401: un 401 haría que el frontend cerrase la sesión.
    throw badRequest('La contraseña actual no es correcta', undefined, 'PASSWORD_ACTUAL_INCORRECTA');
  }

  const passwordHash = await bcrypt.hash(newPassword, config.bcryptRounds);
  userRepository.updatePassword(userId, passwordHash);
}

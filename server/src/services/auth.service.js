// Lógica de negocio de autenticación: registro y login.
import bcrypt from 'bcryptjs';
import { config } from '../config/env.js';
import * as userRepository from '../repositories/user.repository.js';
import { conflict, unauthorized } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';

// Hash falso para comparar cuando el email no existe. Así el login tarda lo mismo
// exista o no el usuario y no se puede averiguar qué emails están registrados.
const DUMMY_HASH = bcrypt.hashSync('contraseña-falsa', config.bcryptRounds);

export async function register({ name, email, password }) {
  if (userRepository.findByEmail(email)) {
    throw conflict('Ya existe una cuenta con ese email', 'EMAIL_EN_USO');
  }

  // bcrypt genera el salt automáticamente y lo guarda dentro del propio hash.
  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);

  // El registro público SIEMPRE crea compradores. El vendedor lo crea el seed.
  const user = userRepository.create({ email, passwordHash, name, role: 'buyer' });
  return { user, token: signToken(user) };
}

export async function login({ email, password }) {
  const record = userRepository.findAuthByEmail(email);

  const valid = await bcrypt.compare(password, record?.passwordHash ?? DUMMY_HASH);
  if (!record || !valid) {
    // Mismo mensaje para "no existe" y "contraseña incorrecta".
    throw unauthorized('Email o contraseña incorrectos', 'CREDENCIALES_INVALIDAS');
  }

  const { passwordHash, ...user } = record; // quitamos el hash antes de devolver
  return { user, token: signToken(user) };
}

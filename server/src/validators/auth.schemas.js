// Esquemas de validación de registro y login.
import { z } from 'zod';

const email = z
  .string({ required_error: 'El email es obligatorio' })
  .trim()
  .toLowerCase()
  .email('El email no es válido')
  .max(254, 'El email es demasiado largo');

// El máximo de 72 es el límite real de bcrypt (ignora lo que pase de ahí).
export const passwordRule = z
  .string({ required_error: 'La contraseña es obligatoria' })
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(72, 'La contraseña no puede superar los 72 caracteres')
  .regex(/[A-Za-z]/, 'La contraseña debe incluir al menos una letra')
  .regex(/\d/, 'La contraseña debe incluir al menos un número');

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'El nombre es obligatorio' })
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre es demasiado largo'),
  email,
  password: passwordRule,
});

// En el login NO se aplican las reglas de complejidad: solo que venga algo.
export const loginSchema = z.object({
  email,
  password: z.string({ required_error: 'La contraseña es obligatoria' }).min(1, 'La contraseña es obligatoria'),
});

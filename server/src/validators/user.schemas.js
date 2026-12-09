// Esquemas de validación del perfil.
import { z } from 'zod';
import { passwordRule } from './auth.schemas.js';

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'El nombre debe tener al menos 2 caracteres')
      .max(100, 'El nombre es demasiado largo')
      .optional(),
    // null o cadena vacía = borrar el teléfono
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\s]{9,15}$/, 'El teléfono no es válido')
      .or(z.literal('').transform(() => null))
      .nullable()
      .optional(),
  })
  .refine((data) => data.name !== undefined || data.phone !== undefined, {
    message: 'Indica al menos un campo para actualizar',
  });

export const changePasswordSchema = z.object({
  currentPassword: z.string({ required_error: 'La contraseña actual es obligatoria' }).min(1, 'La contraseña actual es obligatoria'),
  newPassword: passwordRule,
});

// Esquemas de validación de reseñas.
import { z } from 'zod';

// POST /api/products/:id/reviews
export const createReviewBody = z.object({
  rating: z
    .number({ required_error: 'La valoración es obligatoria', invalid_type_error: 'La valoración debe ser un número' })
    .int('La valoración debe ser un número entero')
    .min(1, 'La valoración mínima es 1 estrella')
    .max(5, 'La valoración máxima es 5 estrellas'),
  // Comentario opcional. Una cadena vacía se guarda como null.
  comment: z
    .string()
    .trim()
    .max(1000, 'El comentario no puede superar los 1000 caracteres')
    .transform((value) => value || null)
    .nullable()
    .optional(),
});

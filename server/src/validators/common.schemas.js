// Esquemas zod reutilizables en varios recursos.
import { z } from 'zod';

// /:id en la URL. z.coerce convierte el texto "5" en el número 5.
export const idParam = z.object({
  id: z.coerce.number({ invalid_type_error: 'El id no es válido' }).int().positive('El id no es válido'),
});

// /:productId en la URL (favoritos)
export const productIdParam = z.object({
  productId: z.coerce
    .number({ invalid_type_error: 'El id del producto no es válido' })
    .int()
    .positive('El id del producto no es válido'),
});

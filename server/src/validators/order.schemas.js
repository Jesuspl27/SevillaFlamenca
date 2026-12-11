// Esquemas de validación de pedidos.
import { z } from 'zod';
import { cartItemsRule } from './cart.schemas.js';

export const ORDER_STATUSES = ['pendiente', 'enviada', 'entregada'];

const text = (label, min, max) =>
  z
    .string({ required_error: `${label} es obligatorio` })
    .trim()
    .min(min, `${label} es demasiado corto`)
    .max(max, `${label} es demasiado largo`);

const shippingSchema = z
  .object({
    name: text('El nombre', 2, 100),
    address: text('La dirección', 5, 200),
    city: text('La ciudad', 2, 100),
    postalCode: z.string({ required_error: 'El código postal es obligatorio' }).trim(),
    country: z.enum(['ES', 'PT'], { errorMap: () => ({ message: 'Solo enviamos a España (ES) y Portugal (PT)' }) }),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\s]{9,15}$/, 'El teléfono no es válido')
      .or(z.literal('').transform(() => null))
      .nullable()
      .optional(),
  })
  // El formato del código postal depende del país.
  .superRefine((data, ctx) => {
    const rules = { ES: /^\d{5}$/, PT: /^\d{4}-\d{3}$/ };
    const hint = { ES: '5 dígitos (ej. 41001)', PT: 'formato 0000-000 (ej. 1000-001)' };
    if (rules[data.country] && !rules[data.country].test(data.postalCode)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['postalCode'],
        message: `El código postal debe tener ${hint[data.country]}`,
      });
    }
  });

// POST /api/orders
export const createOrderBody = z.object({
  items: cartItemsRule,
  shipping: shippingSchema,
});

// PATCH /api/orders/:id/status
export const updateStatusBody = z.object({
  status: z.enum(ORDER_STATUSES, { errorMap: () => ({ message: `El estado debe ser uno de: ${ORDER_STATUSES.join(', ')}` }) }),
});

// Esquemas de validación del carrito. Los usan también los pedidos.
import { z } from 'zod';

// Una línea del carrito: qué talla (variante) y cuántas unidades.
// IMPORTANTE: el cliente NO envía precios; los pone siempre el servidor.
export const cartItemSchema = z.object({
  variantId: z
    .number({ required_error: 'Falta la talla del producto', invalid_type_error: 'La talla no es válida' })
    .int('La talla no es válida')
    .positive('La talla no es válida'),
  quantity: z
    .number({ required_error: 'Falta la cantidad', invalid_type_error: 'La cantidad debe ser un número' })
    .int('La cantidad debe ser un número entero')
    .min(1, 'La cantidad mínima es 1')
    .max(99, 'La cantidad máxima es 99'),
});

export const cartItemsRule = z
  .array(cartItemSchema, { required_error: 'El carrito es obligatorio' })
  .min(1, 'El carrito está vacío')
  .max(50, 'El carrito tiene demasiadas líneas');

// POST /api/cart/preview
export const previewBody = z.object({
  items: cartItemsRule,
});

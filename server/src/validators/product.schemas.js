// Esquemas de validación de productos.
import { z } from 'zod';

// Los parámetros de la URL llegan siempre como texto: se comprueba que sea un entero,
// se convierte a número y se limita su rango. Si no viene, se usa el valor por defecto.
const intQuery = (fallback, max) =>
  z
    .string()
    .regex(/^\d+$/, 'Debe ser un número entero positivo')
    .transform(Number)
    .pipe(z.number().int().min(1, 'Debe ser al menos 1').max(max, `No puede ser mayor que ${max}`))
    .optional()
    .transform((value) => value ?? fallback);

export const SORT_OPTIONS = ['newest', 'oldest', 'price_asc', 'price_desc'];

// GET /api/products?search=&category=&sort=&page=&limit=
export const listQuery = z.object({
  search: z
    .string()
    .trim()
    .max(100, 'La búsqueda es demasiado larga')
    .optional()
    .transform((value) => value || undefined),
  category: intQuery(undefined, 1_000_000),
  sort: z.enum(SORT_OPTIONS, { errorMap: () => ({ message: `El orden debe ser uno de: ${SORT_OPTIONS.join(', ')}` }) }).default('newest'),
  page: intQuery(1, 100_000),
  limit: intQuery(12, 48),
});

const variantSchema = z.object({
  size: z.string({ required_error: 'La talla es obligatoria' }).trim().min(1, 'La talla es obligatoria').max(10, 'La talla es demasiado larga'),
  stock: z
    .number({ required_error: 'El stock es obligatorio', invalid_type_error: 'El stock debe ser un número' })
    .int('El stock debe ser un número entero')
    .min(0, 'El stock no puede ser negativo')
    .max(9999, 'El stock es demasiado grande'),
});

// Imagen: una ruta propia (/images/...) o una URL http(s). Sin ".." para evitar rutas raras.
const imageRule = z
  .string()
  .trim()
  .max(300, 'La ruta de la imagen es demasiado larga')
  .regex(/^(\/images\/[\w\-./]+|https?:\/\/\S+)$/, 'La imagen debe ser una ruta /images/... o una URL http(s)')
  .refine((value) => !value.includes('..'), 'La imagen no es válida');

// Cuerpo de POST /api/products y PUT /api/products/:id (mismo formato).
// El precio va en CÉNTIMOS (entero) para evitar errores de decimales.
export const productBody = z.object({
  name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(120, 'El nombre es demasiado largo'),
  description: z.string().trim().max(2000, 'La descripción es demasiado larga').default(''),
  priceCents: z
    .number({ required_error: 'El precio es obligatorio', invalid_type_error: 'El precio debe ser un número' })
    .int('El precio debe estar en céntimos (entero)')
    .min(1, 'El precio debe ser mayor que 0')
    .max(1_000_000, 'El precio es demasiado alto'),
  categoryId: z
    .number({ required_error: 'La categoría es obligatoria', invalid_type_error: 'La categoría no es válida' })
    .int()
    .positive('La categoría no es válida'),
  color: z.string().trim().max(40, 'El color es demasiado largo').nullable().optional(),
  image: imageRule.nullable().optional(),
  isActive: z.boolean().default(true),
  variants: z
    .array(variantSchema)
    .min(1, 'Añade al menos una talla')
    .max(20, 'Demasiadas tallas')
    .refine((list) => new Set(list.map((v) => v.size)).size === list.length, 'Hay tallas repetidas'),
});

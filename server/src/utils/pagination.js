// Utilidades de paginación. page empieza en 1.

// Cuántas filas hay que saltarse para llegar a la página pedida.
export const offsetFor = (page, limit) => (page - 1) * limit;

// Metadatos que se devuelven junto a la lista para que el frontend pinte la paginación.
export const buildMeta = (total, page, limit) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

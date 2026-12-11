// Lógica de negocio del catálogo: búsqueda pública y gestión de productos por el vendedor.
import * as categoryRepository from '../repositories/category.repository.js';
import * as productRepository from '../repositories/product.repository.js';
import * as variantRepository from '../repositories/variant.repository.js';
import { badRequest, forbidden, notFound } from '../utils/AppError.js';
import { buildMeta, offsetFor } from '../utils/pagination.js';

// ---------------------------------------------------------------- helpers
function getExisting(id) {
  const product = productRepository.findById(id);
  if (!product) throw notFound('Producto no encontrado');
  return product;
}

// Autorización por recurso: el vendedor solo toca SUS productos (no basta con el rol).
function assertOwner(actor, product) {
  if (product.seller.id !== actor.id) {
    throw forbidden('Este producto pertenece a otro vendedor');
  }
}

function assertCategoryExists(categoryId) {
  if (!categoryRepository.findById(categoryId)) {
    throw badRequest('La categoría no existe', undefined, 'CATEGORIA_INVALIDA');
  }
}

// Deja las tallas del producto exactamente como las envía el vendedor.
function syncVariants(productId, submitted) {
  const wanted = new Map(submitted.map((v) => [v.size, v.stock]));

  for (const [size, stock] of wanted) {
    variantRepository.upsert(productId, size, stock);
  }

  // Tallas que ya no vienen en el formulario:
  for (const existing of variantRepository.findByProduct(productId)) {
    if (wanted.has(existing.size)) continue;
    if (variantRepository.isReferenced(existing.id)) {
      // Está en pedidos antiguos: no se puede borrar, se deja sin stock.
      variantRepository.setStock(existing.id, 0);
    } else {
      variantRepository.remove(existing.id);
    }
  }
}

function withVariants(product) {
  return { ...product, variants: variantRepository.findByProduct(product.id) };
}

// ---------------------------------------------------------------- público
export function list({ search, category, sort, page, limit }) {
  const { items, total } = productRepository.search({
    search,
    categoryId: category,
    sort,
    limit,
    offset: offsetFor(page, limit),
  });
  return { data: items, meta: buildMeta(total, page, limit) };
}

export function getById(id) {
  const product = getExisting(id);
  // Un producto retirado (inactivo) no es visible públicamente.
  if (!product.isActive) throw notFound('Producto no encontrado');
  return withVariants(product);
}

// ---------------------------------------------------------------- vendedor
export function listMine(actor) {
  const products = productRepository.findBySeller(actor.id);
  const variants = variantRepository.findByProductIds(products.map((p) => p.id));
  return products.map((p) => ({
    ...p,
    variants: variants.filter((v) => v.productId === p.id).map(({ productId, ...rest }) => rest),
  }));
}

export function getMineById(actor, id) {
  const product = getExisting(id);
  assertOwner(actor, product);
  return withVariants(product);
}

export function create(actor, data) {
  assertCategoryExists(data.categoryId);

  const id = productRepository.inTransaction(() => {
    const newId = productRepository.insert({ ...data, sellerId: actor.id });
    syncVariants(newId, data.variants);
    return newId;
  });

  return withVariants(getExisting(id));
}

export function update(actor, id, data) {
  const product = getExisting(id);
  assertOwner(actor, product);
  assertCategoryExists(data.categoryId);

  productRepository.inTransaction(() => {
    productRepository.update(id, data);
    syncVariants(id, data.variants);
  });

  return withVariants(getExisting(id));
}

export function remove(actor, id) {
  const product = getExisting(id);
  assertOwner(actor, product);

  if (productRepository.hasOrders(id)) {
    // Tiene pedidos: se conserva el histórico y solo se oculta de la tienda.
    productRepository.setActive(id, false);
  } else {
    productRepository.remove(id);
  }
}

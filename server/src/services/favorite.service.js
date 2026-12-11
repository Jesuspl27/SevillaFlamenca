// Lógica de negocio de favoritos (lista de deseos).
import * as favoriteRepository from '../repositories/favorite.repository.js';
import * as productRepository from '../repositories/product.repository.js';
import { notFound } from '../utils/AppError.js';

export function list(userId) {
  return productRepository.findFavorites(userId);
}

export function add(userId, productId) {
  const product = productRepository.findById(productId);
  if (!product || !product.isActive) throw notFound('Producto no encontrado');
  favoriteRepository.add(userId, productId);
}

// Idempotente: quitar algo que no era favorito tampoco da error.
export function remove(userId, productId) {
  favoriteRepository.remove(userId, productId);
}

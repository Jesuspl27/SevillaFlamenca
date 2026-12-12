// Lógica de negocio de reseñas y valoraciones.
// Reglas: solo comenta quien ha comprado el producto, una reseña por usuario y producto,
// y solo el autor puede borrar la suya.
import * as productRepository from '../repositories/product.repository.js';
import * as reviewRepository from '../repositories/review.repository.js';
import { conflict, forbidden, notFound } from '../utils/AppError.js';

// Las reseñas solo existen sobre productos visibles en la tienda.
function getActiveProduct(productId) {
  const product = productRepository.findById(productId);
  if (!product || !product.isActive) throw notFound('Producto no encontrado');
  return product;
}

export function listByProduct(productId) {
  getActiveProduct(productId);
  return {
    reviews: reviewRepository.findByProduct(productId),
    ...reviewRepository.getStats(productId), // { avgRating, reviewCount }
  };
}

// Le dice al frontend si debe mostrar el formulario de reseña y, si no, por qué.
export function eligibility(actor, productId) {
  getActiveProduct(productId);

  if (actor.role !== 'buyer') return { canReview: false, reason: 'SOLO_COMPRADORES' };
  if (!reviewRepository.userBoughtProduct(actor.id, productId)) {
    return { canReview: false, reason: 'NO_COMPRADO' };
  }
  if (reviewRepository.findByUserAndProduct(actor.id, productId)) {
    return { canReview: false, reason: 'YA_VALORADO' };
  }
  return { canReview: true, reason: null };
}

export function create(actor, productId, { rating, comment }) {
  const { canReview, reason } = eligibility(actor, productId);

  if (!canReview) {
    if (reason === 'YA_VALORADO') throw conflict('Ya has valorado este producto', 'YA_VALORADO');
    throw forbidden('Solo puedes valorar productos que hayas comprado', reason);
  }

  return reviewRepository.create({ productId, userId: actor.id, rating, comment });
}

export function remove(actor, reviewId) {
  const review = reviewRepository.findById(reviewId);
  if (!review) throw notFound('Reseña no encontrada');
  if (review.author.id !== actor.id) throw forbidden('Solo puedes borrar tus propias reseñas');
  reviewRepository.remove(reviewId);
}

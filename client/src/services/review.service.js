// Llamadas a la API de reseñas.
import { api } from './api.js';

// -> { reviews, avgRating, reviewCount }
export const listByProduct = (productId) => api.get(`/products/${productId}/reviews`);
// -> { canReview, reason }
export const eligibility = (productId) => api.get(`/products/${productId}/review-eligibility`);
export const create = (productId, data) =>
  api.post(`/products/${productId}/reviews`, data).then((r) => r.review);
export const remove = (reviewId) => api.delete(`/reviews/${reviewId}`);

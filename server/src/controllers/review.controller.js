// Capa HTTP de reseñas. El autor sale SIEMPRE del token (req.user).
import * as reviewService from '../services/review.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listByProduct = asyncHandler(async (req, res) => {
  res.json(reviewService.listByProduct(req.params.id)); // { reviews, avgRating, reviewCount }
});

export const eligibility = asyncHandler(async (req, res) => {
  res.json(reviewService.eligibility(req.user, req.params.id)); // { canReview, reason }
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json({ review: reviewService.create(req.user, req.params.id, req.body) });
});

export const remove = asyncHandler(async (req, res) => {
  reviewService.remove(req.user, req.params.id);
  res.status(204).end();
});

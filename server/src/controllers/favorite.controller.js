// Capa HTTP de favoritos. El usuario sale SIEMPRE del token (req.user).
import * as favoriteService from '../services/favorite.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  res.json({ products: favoriteService.list(req.user.id) });
});

export const add = asyncHandler(async (req, res) => {
  favoriteService.add(req.user.id, req.params.productId);
  res.status(204).end();
});

export const remove = asyncHandler(async (req, res) => {
  favoriteService.remove(req.user.id, req.params.productId);
  res.status(204).end();
});

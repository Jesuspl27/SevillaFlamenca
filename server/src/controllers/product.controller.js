// Capa HTTP de productos. req.query / req.body / req.params llegan ya validados y convertidos.
import * as productService from '../services/product.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  res.json(productService.list(req.query)); // { data, meta }
});

export const getById = asyncHandler(async (req, res) => {
  res.json({ product: productService.getById(req.params.id) });
});

export const listMine = asyncHandler(async (req, res) => {
  res.json({ products: productService.listMine(req.user) });
});

export const getMineById = asyncHandler(async (req, res) => {
  res.json({ product: productService.getMineById(req.user, req.params.id) });
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json({ product: productService.create(req.user, req.body) });
});

export const update = asyncHandler(async (req, res) => {
  res.json({ product: productService.update(req.user, req.params.id, req.body) });
});

export const remove = asyncHandler(async (req, res) => {
  productService.remove(req.user, req.params.id);
  res.status(204).end();
});

// Capa HTTP de pedidos. El comprador/vendedor sale SIEMPRE del token (req.user).
import * as orderService from '../services/order.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  res.status(201).json({ order: orderService.createOrder(req.user.id, req.body) });
});

export const listMine = asyncHandler(async (req, res) => {
  res.json({ orders: orderService.listMine(req.user.id) });
});

export const listForSeller = asyncHandler(async (req, res) => {
  res.json({ orders: orderService.listForSeller(req.user.id) });
});

export const getById = asyncHandler(async (req, res) => {
  res.json({ order: orderService.getOrder(req.user, req.params.id) });
});

export const updateStatus = asyncHandler(async (req, res) => {
  res.json({ order: orderService.updateStatus(req.user, req.params.id, req.body.status) });
});

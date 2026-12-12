// Capa HTTP del carrito.
import * as orderService from '../services/order.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const preview = asyncHandler(async (req, res) => {
  res.json(orderService.previewCart(req.body.items));
});

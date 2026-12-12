// /api/products
// IMPORTANTE: las rutas fijas (/mine) van ANTES que /:id; si no, Express interpretaría
// "mine" como si fuera un id.
import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import * as reviewController from '../controllers/review.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.schemas.js';
import { listQuery, productBody } from '../validators/product.schemas.js';
import { createReviewBody } from '../validators/review.schemas.js';

const router = Router();
const sellerOnly = [authenticate, requireRole('seller')];

// Públicas
router.get('/', validate({ query: listQuery }), productController.list);

// Del vendedor (antes de /:id)
router.get('/mine', ...sellerOnly, productController.listMine);
router.get('/mine/:id', ...sellerOnly, validate({ params: idParam }), productController.getMineById);

// Detalle público
router.get('/:id', validate({ params: idParam }), productController.getById);

// Reseñas del producto
router.get('/:id/reviews', validate({ params: idParam }), reviewController.listByProduct);
router.get('/:id/review-eligibility', authenticate, validate({ params: idParam }), reviewController.eligibility);
router.post(
  '/:id/reviews',
  authenticate,
  requireRole('buyer'),
  validate({ params: idParam, body: createReviewBody }),
  reviewController.create,
);

// Escritura (solo vendedor; la propiedad del producto se comprueba en el service)
router.post('/', ...sellerOnly, validate({ body: productBody }), productController.create);
router.put('/:id', ...sellerOnly, validate({ params: idParam, body: productBody }), productController.update);
router.delete('/:id', ...sellerOnly, validate({ params: idParam }), productController.remove);

export default router;

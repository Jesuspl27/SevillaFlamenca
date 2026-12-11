// /api/orders — todas exigen sesión.
// IMPORTANTE: /seller va ANTES que /:id; si no, Express leería "seller" como un id.
import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.schemas.js';
import { createOrderBody, updateStatusBody } from '../validators/order.schemas.js';

const router = Router();

router.use(authenticate);

// Comprador
router.post('/', requireRole('buyer'), validate({ body: createOrderBody }), orderController.create);
router.get('/', requireRole('buyer'), orderController.listMine);

// Vendedor
router.get('/seller', requireRole('seller'), orderController.listForSeller);

// Detalle: comprador propietario o vendedor implicado (se comprueba en el service)
router.get('/:id', validate({ params: idParam }), orderController.getById);

// Cambio de estado: solo vendedor
router.patch(
  '/:id/status',
  requireRole('seller'),
  validate({ params: idParam, body: updateStatusBody }),
  orderController.updateStatus,
);

export default router;

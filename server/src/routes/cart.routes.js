// /api/cart (pública: el carrito vive en el navegador, aquí solo se consulta su estado real)
import { Router } from 'express';
import * as cartController from '../controllers/cart.controller.js';
import { validate } from '../middleware/validate.js';
import { previewBody } from '../validators/cart.schemas.js';

const router = Router();

router.post('/preview', validate({ body: previewBody }), cartController.preview);

export default router;

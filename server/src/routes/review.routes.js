// /api/reviews — borrar una reseña propia.
// (Listar y crear reseñas cuelga de /api/products/:id/reviews, ver product.routes.js)
import { Router } from 'express';
import * as reviewController from '../controllers/review.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.schemas.js';

const router = Router();

router.delete('/:id', authenticate, validate({ params: idParam }), reviewController.remove);

export default router;

// /api/favorites — todas exigen sesión.
import { Router } from 'express';
import * as favoriteController from '../controllers/favorite.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { productIdParam } from '../validators/common.schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', favoriteController.list);
router.put('/:productId', validate({ params: productIdParam }), favoriteController.add);
router.delete('/:productId', validate({ params: productIdParam }), favoriteController.remove);

export default router;

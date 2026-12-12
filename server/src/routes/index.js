// Router raíz: reúne todos los routers bajo /api.
// En las siguientes fases se añadirán aquí pedidos, reseñas, favoritos, etc.
import { Router } from 'express';
import authRoutes from './auth.routes.js';
import cartRoutes from './cart.routes.js';
import categoryRoutes from './category.routes.js';
import favoriteRoutes from './favorite.routes.js';
import orderRoutes from './order.routes.js';
import productRoutes from './product.routes.js';
import reviewRoutes from './review.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/reviews', reviewRoutes);
router.use('/favorites', favoriteRoutes);

export default router;

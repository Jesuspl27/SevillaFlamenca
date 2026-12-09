// Router raíz: reúne todos los routers bajo /api.
// En las siguientes fases se añadirán aquí categorías, productos, pedidos, etc.
import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);

export default router;

import { Router } from 'express';
import authRoutes from './auth.routes';
import taskRoutes from './task.routes';
import healthRoutes from './health.routes';

const router = Router();

// Mount route modules
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);

// API info route
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Mobile App API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      tasks: '/api/tasks',
    },
    documentation: 'See README.md for API documentation',
  });
});

export default router;
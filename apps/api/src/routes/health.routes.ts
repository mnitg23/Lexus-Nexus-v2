import { Router } from 'express';
import { HealthController } from '../controllers/health.controller';

const router = Router();

// Health check routes
router.get('/', HealthController.health);
router.get('/ready', HealthController.ready);
router.get('/live', HealthController.live);

export default router;
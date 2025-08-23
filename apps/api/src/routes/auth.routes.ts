import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validate } from '../middleware/validation';
import { authenticate } from '../middleware/auth';
import { RegisterRequestSchema, LoginRequestSchema, RefreshTokenRequestSchema } from '@monorepo/types';

const router = Router();

// Public routes
router.post('/register', validate(RegisterRequestSchema), AuthController.register);
router.post('/login', validate(LoginRequestSchema), AuthController.login);
router.post('/refresh', validate(RefreshTokenRequestSchema), AuthController.refresh);
router.post('/logout', validate(RefreshTokenRequestSchema), AuthController.logout);

// Protected routes
router.get('/profile', authenticate, AuthController.profile);
router.post('/logout-all', authenticate, AuthController.logoutAll);

export default router;
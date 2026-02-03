import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../utils/validation';
import { loginSchema } from '../utils/validation-schemas';

const router = Router();

// Rate limiter for login endpoint
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window
    message: 'Too many login attempts, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
});

/**
 * POST /auth/login
 * Login with email and password
 */
router.post('/login', loginLimiter, validate(loginSchema), authController.login);

/**
 * GET /auth/me
 * Get current user info (requires authentication)
 */
router.get('/me', authenticate, authController.getMe);

export default router;

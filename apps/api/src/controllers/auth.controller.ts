import { Request, Response } from 'express';
import { asyncHandler } from '../lib/errors';
import { authService } from '../services/auth.service';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

/**
 * POST /auth/login
 * Login with email and password
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    sendSuccess(res, result, 'Login successful');
});

/**
 * GET /auth/me
 * Get current user info
 */
export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const user = await authService.getMe(req.user.userId);
    sendSuccess(res, user);
});

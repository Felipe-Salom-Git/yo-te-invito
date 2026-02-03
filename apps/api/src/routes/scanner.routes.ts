import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { UserRole } from '@prisma/client';
import * as scannerController from '../controllers/scanner.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../utils/validation';
import { validateTicketSchema, searchTicketSchema } from '../utils/validation-schemas';

const router = Router();

// Rate limiter for scanner endpoints
const scannerLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 60, // 60 requests per minute
    message: 'Too many scan requests, please slow down',
    standardHeaders: true,
    legacyHeaders: false,
});

/**
 * POST /scanner/validate
 * Validate ticket with atomic transaction
 * Rate limited to prevent abuse
 */
router.post(
    '/validate',
    scannerLimiter,
    authenticate,
    authorize(UserRole.SCANNER, UserRole.ADMIN),
    validate(validateTicketSchema),
    scannerController.validateTicket
);

/**
 * GET /scanner/search
 * Search tickets by holder info (dni, name, email)
 */
router.get(
    '/search',
    authenticate,
    authorize(UserRole.SCANNER, UserRole.ADMIN, UserRole.PRODUCTORA),
    validate(searchTicketSchema, 'query'),
    scannerController.searchTickets
);

/**
 * GET /scanner/history/:eventId
 * Get scan history for an event
 */
router.get(
    '/history/:eventId',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.PRODUCTORA),
    scannerController.getScanHistory
);

export default router;

import { Router } from 'express';
import { UserRole } from '@prisma/client';
import * as ledgerController from '../controllers/ledger.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

/**
 * GET /ledger/verify
 * Verify ledger chain integrity
 * Query params: eventId?, ticketId?
 */
router.get(
    '/verify',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.PRODUCTORA),
    ledgerController.verifyChain
);

/**
 * GET /ledger/ticket/:ticketId
 * Get ledger history for a specific ticket
 */
router.get(
    '/ticket/:ticketId',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.PRODUCTORA),
    ledgerController.getTicketHistory
);

/**
 * GET /ledger/event/:eventId
 * Get ledger history for an event
 */
router.get(
    '/event/:eventId',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.PRODUCTORA),
    ledgerController.getEventHistory
);

/**
 * GET /ledger/stats
 * Get ledger statistics
 * Query params: eventId?
 */
router.get(
    '/stats',
    authenticate,
    authorize(UserRole.ADMIN),
    ledgerController.getStats
);

export default router;

import { Router } from 'express';
import { UserRole } from '@prisma/client';
import * as ticketController from '../controllers/ticket.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../utils/validation';
import { revokeTicketSchema } from '../utils/validation-schemas';

const router = Router();

/**
 * All ticket routes require authentication
 */

// GET /tickets - Get all tickets (ADMIN sees all, PRODUCTORA sees their events' tickets)
router.get(
    '/',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.PRODUCTORA),
    ticketController.getTickets
);

// POST /tickets/:id/revoke - Revoke a ticket
router.post(
    '/:id/revoke',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.PRODUCTORA),
    validate(revokeTicketSchema),
    ticketController.revokeTicket
);

export default router;

import { Response } from 'express';
import { asyncHandler } from '../lib/errors';
import { ticketService } from '../services/ticket.service';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

/**
 * GET /tickets
 * Get all tickets (filtered by role)
 */
export const getTickets = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { status, eventId } = req.query;

    const tickets = await ticketService.getTickets(req.user.userId, req.user.role, {
        status: status as string,
        eventId: eventId as string,
    });

    sendSuccess(res, tickets);
});

/**
 * POST /tickets/:id/revoke
 * Revoke a ticket
 */
export const revokeTicket = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { id } = req.params;
    const { reason } = req.body;

    const ticket = await ticketService.revokeTicket(req.user.userId, req.user.role, id, reason);

    sendSuccess(res, ticket, 'Ticket revoked successfully');
});

import { Request, Response } from 'express';
import { asyncHandler } from '../lib/errors';
import { scannerService } from '../services/scanner.service';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

/**
 * POST /scanner/validate
 * Validate ticket (atomic transaction)
 */
export const validateTicket = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { qrData, ticketId, location } = req.body;

    const result = await scannerService.validateTicket(
        req.user.userId,
        qrData,
        ticketId,
        location
    );

    if (result.success) {
        sendSuccess(res, result.ticket, result.message);
    } else {
        res.status(400).json({
            success: false,
            error: result.message,
            result: result.result,
        });
    }
});

/**
 * GET /scanner/search
 * Search tickets by holder info
 */
export const searchTickets = asyncHandler(async (req: Request, res: Response) => {
    const { dni, name, email } = req.query;

    const tickets = await scannerService.searchTickets(
        dni as string,
        name as string,
        email as string
    );

    sendSuccess(res, tickets);
});

/**
 * GET /scanner/history/:eventId
 * Get scan history for an event
 */
export const getScanHistory = asyncHandler(async (req: Request, res: Response) => {
    const { eventId } = req.params;
    const { limit } = req.query;

    const history = await scannerService.getScanHistory(
        eventId,
        limit ? parseInt(limit as string) : undefined
    );

    sendSuccess(res, history);
});

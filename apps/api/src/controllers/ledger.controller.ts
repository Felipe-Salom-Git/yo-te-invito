import { Request, Response } from 'express';
import { asyncHandler } from '../lib/errors';
import { ledgerService } from '../services/ledger.service';
import { sendSuccess } from '../utils/response';

/**
 * GET /ledger/verify
 * Verify ledger chain integrity
 */
export const verifyChain = asyncHandler(async (req: Request, res: Response) => {
    const { eventId, ticketId } = req.query;

    const result = await ledgerService.verifyChain(eventId as string, ticketId as string);

    if (result.success) {
        sendSuccess(res, result);
    } else {
        res.status(400).json({
            success: false,
            ...result,
        });
    }
});

/**
 * GET /ledger/ticket/:ticketId
 * Get ledger history for a ticket
 */
export const getTicketHistory = asyncHandler(async (req: Request, res: Response) => {
    const { ticketId } = req.params;

    const entries = await ledgerService.getTicketHistory(ticketId);

    sendSuccess(res, entries);
});

/**
 * GET /ledger/event/:eventId
 * Get ledger history for an event
 */
export const getEventHistory = asyncHandler(async (req: Request, res: Response) => {
    const { eventId } = req.params;
    const { limit } = req.query;

    const entries = await ledgerService.getEventHistory(
        eventId,
        limit ? parseInt(limit as string) : undefined
    );

    sendSuccess(res, entries);
});

/**
 * GET /ledger/stats
 * Get ledger statistics
 */
export const getStats = asyncHandler(async (req: Request, res: Response) => {
    const { eventId } = req.query;

    const stats = await ledgerService.getStats(eventId as string);

    sendSuccess(res, stats);
});

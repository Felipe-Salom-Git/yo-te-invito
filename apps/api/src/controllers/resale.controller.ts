import { Request, Response } from 'express';
import { asyncHandler } from '../lib/errors';
import { resaleService } from '../services/resale.service';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

/**
 * POST /resale/list
 * List ticket for resale
 */
export const listTicket = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { ticketId, price, expiresAt } = req.body;

    const listing = await resaleService.listTicket(
        req.user.userId,
        ticketId,
        price,
        expiresAt ? new Date(expiresAt) : undefined
    );

    sendSuccess(res, listing, 'Ticket listed for resale successfully', 201);
});

/**
 * GET /resale/listings
 * Get available resale listings
 */
export const getListings = asyncHandler(async (req: Request, res: Response) => {
    const { eventId } = req.query;

    const listings = await resaleService.getAvailableListings(eventId as string);

    sendSuccess(res, listings);
});

/**
 * POST /resale/buy
 * Buy resale listing
 */
export const buyListing = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { listingId, buyerData } = req.body;

    const result = await resaleService.buyListing(listingId, req.user.userId, buyerData);

    sendSuccess(res, result, 'Ticket purchased successfully');
});

/**
 * POST /resale/cancel/:id
 * Cancel resale listing
 */
export const cancelListing = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { id } = req.params;

    const listing = await resaleService.cancelListing(req.user.userId, id);

    sendSuccess(res, listing, 'Listing cancelled successfully');
});

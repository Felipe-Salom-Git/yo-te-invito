import { Request, Response } from 'express';
import { asyncHandler } from '../lib/errors';
import { eventService } from '../services/event.service';
import { sendSuccess, sendPaginated } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

/**
 * GET /events/public
 * Get all public events
 */
export const getPublicEvents = asyncHandler(async (req: Request, res: Response) => {
    const { city, minDate, maxDate, page, limit } = req.query;

    const result = await eventService.getPublicEvents({
        city: city as string,
        minDate: minDate ? new Date(minDate as string) : undefined,
        maxDate: maxDate ? new Date(maxDate as string) : undefined,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
    });

    sendPaginated(res, result.events, result.page, result.limit, result.total);
});

/**
 * GET /events/:id/public
 * Get single public event
 */
export const getPublicEventById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const event = await eventService.getPublicEventById(id);
    sendSuccess(res, event);
});

/**
 * GET /events
 * Get events by role (admin sees all, productora sees only theirs)
 */
export const getEvents = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { isActive, isPublished, city } = req.query;

    const events = await eventService.getEvents(req.user.userId, req.user.role, {
        isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
        isPublished:
            isPublished === 'true' ? true : isPublished === 'false' ? false : undefined,
        city: city as string,
    });

    sendSuccess(res, events);
});

/**
 * POST /events
 * Create new event
 */
export const createEvent = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const event = await eventService.createEvent(req.user.userId, req.body);
    sendSuccess(res, event, 'Event created successfully', 201);
});

/**
 * POST /events/:id/approve
 * Approve event (ADMIN only)
 */
export const approveEvent = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { id } = req.params;
    const event = await eventService.approveEvent(req.user.userId, id);
    sendSuccess(res, event, 'Event approved successfully');
});

/**
 * POST /events/:id/pause
 * Pause event (ADMIN only)
 */
export const pauseEvent = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { id } = req.params;
    const event = await eventService.pauseEvent(req.user.userId, id);
    sendSuccess(res, event, 'Event paused successfully');
});

/**
 * POST /events/:id/cancel
 * Cancel event (ADMIN only)
 */
export const cancelEvent = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) throw new Error('Not authenticated');

    const { id } = req.params;
    const { reason } = req.body;
    const event = await eventService.cancelEvent(req.user.userId, id, reason);
    sendSuccess(res, event, 'Event cancelled successfully');
});

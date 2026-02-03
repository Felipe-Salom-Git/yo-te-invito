import { Request, Response } from 'express';
import { asyncHandler } from '../lib/errors';
import { purchaseService } from '../services/purchase.service';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

/**
 * POST /purchase/hold
 * Create stock hold for tickets
 */
export const holdStock = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { eventId, tandaId, quantity } = req.body;
    const userId = req.user?.userId;

    const result = await purchaseService.holdStock(eventId, tandaId, quantity, userId);
    sendSuccess(res, result, 'Stock held successfully', 201);
});

/**
 * POST /purchase/release
 * Release stock hold
 */
export const releaseHold = asyncHandler(async (req: Request, res: Response) => {
    const { holdId } = req.body;
    const result = await purchaseService.releaseHold(holdId);
    sendSuccess(res, result);
});

/**
 * POST /purchase/create-order
 * Create order from hold
 */
export const createOrder = asyncHandler(async (req: Request, res: Response) => {
    const { holdId, buyerData } = req.body;
    const result = await purchaseService.createOrder(holdId, buyerData);
    sendSuccess(res, result, 'Order created successfully', 201);
});

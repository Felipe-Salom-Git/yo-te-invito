import { Request, Response } from 'express';
import { asyncHandler } from '../lib/errors';
import { sendSuccess, sendPaginated } from '../utils/response';

/**
 * Example Controller
 * Demonstrates the use of asyncHandler and standardized responses
 */

/**
 * GET /api/example
 * List all items with pagination
 */
export const list = asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    // Example data - replace with actual service call
    const items = [
        { id: '1', name: 'Item 1' },
        { id: '2', name: 'Item 2' },
    ];
    const total = 2;

    sendPaginated(res, items, page, limit, total);
});

/**
 * GET /api/example/:id
 * Get a single item by ID
 */
export const getById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    // Example data - replace with actual service call
    const item = { id, name: 'Example Item' };

    sendSuccess(res, item);
});

/**
 * POST /api/example
 * Create a new item
 */
export const create = asyncHandler(async (req: Request, res: Response) => {
    const data = req.body;

    // Example data - replace with actual service call
    const newItem = { id: '3', ...data };

    sendSuccess(res, newItem, 'Item created successfully', 201);
});

/**
 * PUT /api/example/:id
 * Update an existing item
 */
export const update = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const data = req.body;

    // Example data - replace with actual service call
    const updatedItem = { id, ...data };

    sendSuccess(res, updatedItem, 'Item updated successfully');
});

/**
 * DELETE /api/example/:id
 * Delete an item
 */
export const remove = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    // Example service call
    // await exampleService.delete(id);

    sendSuccess(res, null, 'Item deleted successfully', 204);
});

import { Router } from 'express';
import * as resaleController from '../controllers/resale.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../utils/validation';
import { listResaleSchema, buyResaleSchema } from '../utils/validation-schemas';

const router = Router();

/**
 * POST /resale/list
 * List ticket for resale (requires authentication)
 */
router.post('/list', authenticate, validate(listResaleSchema), resaleController.listTicket);

/**
 * GET /resale/listings
 * Get available resale listings (public)
 */
router.get('/listings', resaleController.getListings);

/**
 * POST /resale/buy
 * Buy resale listing (requires authentication)
 */
router.post('/buy', authenticate, validate(buyResaleSchema), resaleController.buyListing);

/**
 * POST /resale/cancel/:id
 * Cancel resale listing (requires authentication)
 */
router.post('/cancel/:id', authenticate, resaleController.cancelListing);

export default router;

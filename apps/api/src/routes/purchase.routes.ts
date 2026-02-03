import { Router } from 'express';
import * as purchaseController from '../controllers/purchase.controller';
import { validate } from '../utils/validation';
import { holdStockSchema, releaseStockSchema, createOrderSchema } from '../utils/validation-schemas';

const router = Router();

/**
 * POST /purchase/hold
 * Create stock hold (15 minutes)
 */
router.post('/hold', validate(holdStockSchema), purchaseController.holdStock);

/**
 * POST /purchase/release
 * Release stock hold
 */
router.post('/release', validate(releaseStockSchema), purchaseController.releaseHold);

/**
 * POST /purchase/create-order
 * Create order from hold and generate tickets
 */
router.post('/create-order', validate(createOrderSchema), purchaseController.createOrder);

export default router;

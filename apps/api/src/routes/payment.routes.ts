import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller';
import { validate } from '../utils/validation';
import { createPaymentSchema } from '../utils/validation-schemas';

const router = Router();

/**
 * POST /payments/:provider/create
 * Create payment (STUB - mercadopago or getnet)
 */
router.post('/:provider/create', validate(createPaymentSchema), paymentController.createPayment);

/**
 * GET /payments/:provider/return
 * Handle payment gateway return (STUB)
 * Query params: orderId, paymentId, status (approved|failed)
 */
router.get('/:provider/return', paymentController.handlePaymentReturn);

export default router;

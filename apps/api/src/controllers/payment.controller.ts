import { Request, Response } from 'express';
import { asyncHandler } from '../lib/errors';
import { paymentService } from '../services/payment.service';
import { sendSuccess } from '../utils/response';

/**
 * POST /payments/:provider/create
 * Create payment (STUB)
 */
export const createPayment = asyncHandler(async (req: Request, res: Response) => {
    const { provider } = req.params;
    const { orderId } = req.body;

    const result = await paymentService.createPayment(
        orderId,
        provider as 'mercadopago' | 'getnet'
    );

    sendSuccess(res, result, 'Payment created successfully', 201);
});

/**
 * GET /payments/:provider/return
 * Handle payment gateway return (STUB)
 */
export const handlePaymentReturn = asyncHandler(async (req: Request, res: Response) => {
    const { provider } = req.params;
    const { orderId, paymentId, status } = req.query;

    if (!orderId || !paymentId || !status) {
        res.status(400).send(`
            <html>
                <body>
                    <h1>Invalid Payment Return</h1>
                    <p>Missing required parameters</p>
                </body>
            </html>
        `);
        return;
    }

    const result = await paymentService.handlePaymentReturn(
        provider,
        orderId as string,
        paymentId as string,
        status as 'approved' | 'failed'
    );

    // Return HTML response for user
    const html = `
        <html>
            <head>
                <title>Payment ${result.success ? 'Successful' : 'Failed'}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
                    .success { color: green; }
                    .error { color: red; }
                </style>
            </head>
            <body>
                <h1 class="${result.success ? 'success' : 'error'}">
                    ${result.success ? '✅ Payment Successful!' : '❌ Payment Failed'}
                </h1>
                <p>${result.message}</p>
                ${result.success ? `<p>Order Number: ${result.order?.orderNumber}</p>` : ''}
                <p><a href="${process.env.WEB_URL || 'http://localhost:3000'}">Return to Home</a></p>
            </body>
        </html>
    `;

    res.send(html);
});

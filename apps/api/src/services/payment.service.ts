import { prisma } from '../lib/prisma';
import { AppError } from '../lib/errors';

/**
 * Payment Service (STUB Implementation)
 * TODO: Integrate with real payment gateways
 */
export class PaymentService {
    /**
     * Create payment for order (STUB)
     * Returns mock redirect URL for development
     */
    async createPayment(orderId: string, provider: 'mercadopago' | 'getnet' = 'mercadopago') {
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                tickets: true,
                user: true,
            },
        });

        if (!order) {
            throw new AppError('Order not found', 404);
        }

        if (order.status !== 'PENDING') {
            throw new AppError('Order is not in pending state', 400);
        }

        // Check if payment already exists
        const existingPayment = await prisma.payment.findUnique({
            where: { orderId },
        });

        if (existingPayment) {
            throw new AppError('Payment already exists for this order', 400);
        }

        // Create payment record
        const payment = await prisma.payment.create({
            data: {
                orderId,
                paymentMethod: provider,
                externalId: `MOCK-${provider.toUpperCase()}-${Date.now()}`,
                status: 'PENDING',
                amount: order.total,
                currency: order.currency,
                payerEmail: order.user?.email || '',
                payerName: order.user
                    ? `${order.user.firstName} ${order.user.lastName}`
                    : 'Guest',
                metadata: {
                    provider,
                    mock: true,
                    orderNumber: order.orderNumber,
                },
            },
        });

        // Generate mock redirect URL
        const baseUrl = process.env.API_URL || 'http://localhost:4000';
        const redirectUrl = `${baseUrl}/api/payments/${provider}/return?orderId=${orderId}&paymentId=${payment.id}`;

        return {
            payment,
            redirectUrl,
            message: 'STUB: Use redirectUrl with ?status=approved or ?status=failed for testing',
        };
    }

    /**
     * Handle payment return (STUB)
     * Simulates payment gateway callback
     */
    async handlePaymentReturn(
        provider: string,
        orderId: string,
        paymentId: string,
        status: 'approved' | 'failed'
    ) {
        return await prisma.$transaction(async (tx) => {
            const payment = await tx.payment.findUnique({
                where: { id: paymentId },
                include: { order: { include: { tickets: true } } },
            });

            if (!payment) {
                throw new AppError('Payment not found', 404);
            }

            if (payment.orderId !== orderId) {
                throw new AppError('Payment does not match order', 400);
            }

            if (payment.status !== 'PENDING') {
                throw new AppError('Payment already processed', 400);
            }

            if (status === 'approved') {
                // Update payment status
                await tx.payment.update({
                    where: { id: paymentId },
                    data: {
                        status: 'APPROVED',
                        paidAt: new Date(),
                    },
                });

                // Update order status
                await tx.order.update({
                    where: { id: orderId },
                    data: { status: 'CONFIRMED' },
                });

                // Activate all tickets
                await tx.ticket.updateMany({
                    where: { orderId },
                    data: { status: 'ACTIVO' },
                });

                // Mark stock hold as used
                await tx.stockHold.updateMany({
                    where: { orderId },
                    data: { released: true },
                });

                // Create ledger entries for ticket activation
                for (const ticket of payment.order.tickets) {
                    await tx.ledgerEntry.create({
                        data: {
                            eventId: ticket.eventId,
                            ticketId: ticket.id,
                            entryType: 'ticket_activated',
                            previousHash: null,
                            currentHash: this.generateHash(
                                ticket.id,
                                'ticket_activated',
                                Date.now()
                            ),
                            data: {
                                ticketCode: ticket.code,
                                paymentId,
                                status: 'ACTIVO',
                            },
                        },
                    });
                }

                return {
                    success: true,
                    message: 'Payment approved successfully',
                    order: payment.order,
                };
            } else {
                // Payment failed
                await tx.payment.update({
                    where: { id: paymentId },
                    data: {
                        status: 'FAILED',
                        errorMessage: 'Payment declined by gateway (MOCK)',
                    },
                });

                // Release stock hold
                const hold = await tx.stockHold.findFirst({
                    where: { orderId },
                });

                if (hold && !hold.released) {
                    await tx.stockHold.update({
                        where: { id: hold.id },
                        data: { released: true },
                    });

                    // Return tickets to available pool
                    if (hold.tandaId) {
                        await tx.tanda.update({
                            where: { id: hold.tandaId },
                            data: {
                                available: {
                                    increment: hold.quantity,
                                },
                            },
                        });
                    }
                }

                // Update order status
                await tx.order.update({
                    where: { id: orderId },
                    data: { status: 'CANCELLED' },
                });

                return {
                    success: false,
                    message: 'Payment failed',
                    error: 'Payment declined by gateway',
                };
            }
        });
    }

    private generateHash(ticketId: string, action: string, timestamp: number): string {
        const crypto = require('crypto');
        return crypto
            .createHash('sha256')
            .update(`${ticketId}:${action}:${timestamp}`)
            .digest('hex');
    }
}

export const paymentService = new PaymentService();

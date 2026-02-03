import { prisma } from '../lib/prisma';
import { AppError } from '../lib/errors';

const STOCK_HOLD_MINUTES = 15;

export class PurchaseService {
    /**
     * Create stock hold for tickets
     * Blocks tickets for 15 minutes
     */
    async holdStock(eventId: string, tandaId: string, quantity: number, userId?: string) {
        return await prisma.$transaction(async (tx) => {
            // Validate event exists and is active
            const event = await tx.event.findUnique({
                where: { id: eventId },
            });

            if (!event || !event.isActive || !event.isPublished) {
                throw new AppError('Event is not available', 400);
            }

            // Validate tanda
            const tanda = await tx.tanda.findUnique({
                where: { id: tandaId },
            });

            if (!tanda || !tanda.isActive) {
                throw new AppError('Tanda is not available', 400);
            }

            if (tanda.eventId !== eventId) {
                throw new AppError('Tanda does not belong to this event', 400);
            }

            // Check sale dates
            const now = new Date();
            if (now < tanda.saleStart) {
                throw new AppError('Sale has not started yet', 400);
            }

            if (now > tanda.saleEnd) {
                throw new AppError('Sale has ended', 400);
            }

            // Check availability
            if (tanda.available < quantity) {
                throw new AppError(
                    `Only ${tanda.available} tickets available, requested ${quantity}`,
                    400
                );
            }

            // Create order
            const order = await tx.order.create({
                data: {
                    userId: userId || 'guest',
                    orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    status: 'PENDING',
                    subtotal: tanda.price.toNumber() * quantity,
                    fees: 0,
                    total: tanda.price.toNumber() * quantity,
                    currency: tanda.currency,
                    expiresAt: new Date(Date.now() + STOCK_HOLD_MINUTES * 60 * 1000),
                },
            });

            // Create stock hold
            const hold = await tx.stockHold.create({
                data: {
                    orderId: order.id,
                    eventId,
                    tandaId,
                    quantity,
                    expiresAt: order.expiresAt!,
                },
            });

            // Decrease available tickets
            await tx.tanda.update({
                where: { id: tandaId },
                data: {
                    available: {
                        decrement: quantity,
                    },
                },
            });

            return {
                holdId: hold.id,
                orderId: order.id,
                orderNumber: order.orderNumber,
                expiresAt: hold.expiresAt,
                quantity,
                total: order.total,
                currency: order.currency,
            };
        });
    }

    /**
     * Release stock hold
     * Returns tickets to available pool
     */
    async releaseHold(holdId: string) {
        return await prisma.$transaction(async (tx) => {
            const hold = await tx.stockHold.findUnique({
                where: { id: holdId },
                include: { order: true },
            });

            if (!hold) {
                throw new AppError('Hold not found', 404);
            }

            if (hold.released) {
                throw new AppError('Hold already released', 400);
            }

            // Mark as released
            await tx.stockHold.update({
                where: { id: holdId },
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

            // Cancel order if still pending
            if (hold.order.status === 'PENDING') {
                await tx.order.update({
                    where: { id: hold.orderId },
                    data: { status: 'EXPIRED' },
                });
            }

            return { success: true, message: 'Hold released successfully' };
        });
    }

    /**
     * Create order from hold
     * Generates tickets for the order
     */
    async createOrder(holdId: string, buyerData: any) {
        return await prisma.$transaction(async (tx) => {
            const hold = await tx.stockHold.findUnique({
                where: { id: holdId },
                include: {
                    order: true,
                },
            });

            if (!hold) {
                throw new AppError('Hold not found', 404);
            }

            if (hold.released) {
                throw new AppError('Hold has been released', 400);
            }

            if (new Date() > hold.expiresAt) {
                throw new AppError('Hold has expired', 400);
            }

            const order = hold.order;

            if (order.status !== 'PENDING') {
                throw new AppError('Order is not in pending state', 400);
            }

            // Get tanda info for ticket generation
            const tanda = await tx.tanda.findUnique({
                where: { id: hold.tandaId! },
                include: { event: true },
            });

            if (!tanda) {
                throw new AppError('Tanda not found', 404);
            }

            // Generate tickets
            const tickets = [];
            for (let i = 0; i < hold.quantity; i++) {
                const code = `TKT-${tanda.eventId.substring(0, 8)}-${Date.now()}-${i}`;
                const qrData = `${tanda.eventId}:${tanda.id}:${order.id}:${Date.now()}:${i}`;

                const ticket = await tx.ticket.create({
                    data: {
                        eventId: tanda.eventId,
                        tandaId: tanda.id,
                        orderId: order.id,
                        code,
                        qrData,
                        status: 'EMITIDO',
                        price: tanda.price,
                        currency: tanda.currency,
                        holderName: `${buyerData.firstName} ${buyerData.lastName}`,
                        holderEmail: buyerData.email,
                        holderDni: buyerData.dni,
                        isTransferable: true,
                    },
                });

                tickets.push(ticket);

                // Create ledger entry
                await tx.ledgerEntry.create({
                    data: {
                        eventId: tanda.eventId,
                        ticketId: ticket.id,
                        entryType: 'ticket_created',
                        previousHash: null,
                        currentHash: this.generateHash(ticket.id, 'ticket_created', Date.now()),
                        data: {
                            ticketCode: ticket.code,
                            orderId: order.id,
                            price: ticket.price.toString(),
                            holder: buyerData,
                        },
                    },
                });
            }

            return {
                order,
                tickets,
                event: tanda.event,
                tanda,
            };
        });
    }

    /**
     * Release expired holds automatically
     * Should be called by a cron job
     */
    async releaseExpiredHolds() {
        const expiredHolds = await prisma.stockHold.findMany({
            where: {
                expiresAt: { lt: new Date() },
                released: false,
            },
        });

        for (const hold of expiredHolds) {
            try {
                await this.releaseHold(hold.id);
            } catch (error) {
                console.error(`Failed to release hold ${hold.id}:`, error);
            }
        }

        return { released: expiredHolds.length };
    }

    /**
     * Simple hash generation for ledger
     */
    private generateHash(ticketId: string, action: string, timestamp: number): string {
        const crypto = require('crypto');
        return crypto
            .createHash('sha256')
            .update(`${ticketId}:${action}:${timestamp}`)
            .digest('hex');
    }
}

export const purchaseService = new PurchaseService();

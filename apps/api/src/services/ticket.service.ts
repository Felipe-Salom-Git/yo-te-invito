import { prisma } from '../lib/prisma';
import { AppError } from '../lib/errors';
import { UserRole } from '@prisma/client';

export class TicketService {
    /**
     * Get all tickets (with filters by role)
     */
    async getTickets(userId: string, role: UserRole, filters?: any) {
        const where: any = {};

        // PRODUCTORA only sees tickets for their events
        if (role === UserRole.PRODUCTORA) {
            where.event = { createdById: userId };
        }

        // Apply additional filters
        if (filters?.status) where.status = filters.status;
        if (filters?.eventId) where.eventId = filters.eventId;

        const tickets = await prisma.ticket.findMany({
            where,
            include: {
                event: {
                    select: { name: true, startDate: true, venue: true },
                },
                tanda: {
                    select: { name: true, price: true },
                },
                owner: {
                    select: { firstName: true, lastName: true, email: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return tickets;
    }

    /**
     * Revoke ticket (ADMIN or event owner only)
     */
    async revokeTicket(userId: string, role: UserRole, ticketId: string, reason: string) {
        return await prisma.$transaction(async (tx) => {
            const ticket = await tx.ticket.findUnique({
                where: { id: ticketId },
                include: { event: true },
            });

            if (!ticket) {
                throw new AppError('Ticket not found', 404);
            }

            // Check permissions
            if (role === UserRole.PRODUCTORA && ticket.event.createdById !== userId) {
                throw new AppError('You can only revoke tickets for your own events', 403);
            }

            if (ticket.status === 'REVOCADO') {
                throw new AppError('Ticket is already revoked', 400);
            }

            if (ticket.status === 'VALIDADO') {
                throw new AppError('Cannot revoke a validated ticket', 400);
            }

            // Revoke ticket
            const updated = await tx.ticket.update({
                where: { id: ticketId },
                data: { status: 'REVOCADO' },
            });

            // Create audit log
            await tx.auditLog.create({
                data: {
                    userId,
                    action: 'ticket_revoked',
                    entity: 'ticket',
                    entityId: ticketId,
                    reason,
                    oldValue: { status: ticket.status },
                    newValue: { status: 'REVOCADO' },
                },
            });

            // Create ledger entry
            await tx.ledgerEntry.create({
                data: {
                    eventId: ticket.eventId,
                    ticketId: ticket.id,
                    entryType: 'ticket_revoked',
                    previousHash: null,
                    currentHash: this.generateHash(ticket.id, 'ticket_revoked', Date.now()),
                    data: {
                        ticketCode: ticket.code,
                        reason,
                        revokedBy: userId,
                    },
                },
            });

            return updated;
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

export const ticketService = new TicketService();

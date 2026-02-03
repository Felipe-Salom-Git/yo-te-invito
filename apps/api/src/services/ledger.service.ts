import { prisma } from '../lib/prisma';
import { AppError } from '../lib/errors';
import crypto from 'crypto';

export class LedgerService {
    /**
     * Verify ledger chain integrity
     * Checks if hashes are consistent
     */
    async verifyChain(eventId?: string, ticketId?: string) {
        const where: any = {};

        if (eventId) where.eventId = eventId;
        if (ticketId) where.ticketId = ticketId;

        const entries = await prisma.ledgerEntry.findMany({
            where,
            orderBy: { createdAt: 'asc' },
        });

        if (entries.length === 0) {
            return {
                success: true,
                message: 'No entries to verify',
                totalEntries: 0,
                verified: 0,
                failed: 0,
            };
        }

        let verified = 0;
        let failed = 0;
        const failedEntries: any[] = [];

        // Verify each entry
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];

            // Recalculate hash
            const calculatedHash = this.calculateHash(
                entry.ticketId || '',
                entry.entryType,
                entry.createdAt.getTime(),
                entry.data
            );

            if (calculatedHash === entry.currentHash) {
                verified++;

                // Mark as verified if not already
                if (!entry.verified) {
                    await prisma.ledgerEntry.update({
                        where: { id: entry.id },
                        data: { verified: true },
                    });
                }
            } else {
                failed++;
                failedEntries.push({
                    id: entry.id,
                    ticketId: entry.ticketId,
                    entryType: entry.entryType,
                    expectedHash: calculatedHash,
                    actualHash: entry.currentHash,
                });
            }

            // Verify chain (previousHash matches previous entry's currentHash)
            if (i > 0) {
                const prevEntry = entries[i - 1];
                if (
                    entry.previousHash &&
                    prevEntry.ticketId === entry.ticketId &&
                    entry.previousHash !== prevEntry.currentHash
                ) {
                    failed++;
                    failedEntries.push({
                        id: entry.id,
                        ticketId: entry.ticketId,
                        error: 'Chain broken: previousHash does not match',
                    });
                }
            }
        }

        return {
            success: failed === 0,
            message: failed === 0 ? 'All entries verified successfully' : 'Some entries failed verification',
            totalEntries: entries.length,
            verified,
            failed,
            failedEntries: failedEntries.length > 0 ? failedEntries : undefined,
        };
    }

    /**
     * Get ledger entries for a ticket
     */
    async getTicketHistory(ticketId: string) {
        const entries = await prisma.ledgerEntry.findMany({
            where: { ticketId },
            orderBy: { createdAt: 'asc' },
        });

        return entries;
    }

    /**
     * Get ledger entries for an event
     */
    async getEventHistory(eventId: string, limit: number = 100) {
        const entries = await prisma.ledgerEntry.findMany({
            where: { eventId },
            include: {
                ticket: {
                    select: {
                        code: true,
                        holderName: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });

        return entries;
    }

    /**
     * Get ledger statistics
     */
    async getStats(eventId?: string) {
        const where = eventId ? { eventId } : {};

        const [
            total,
            byType,
            verified,
            recent,
        ] = await Promise.all([
            prisma.ledgerEntry.count({ where }),
            prisma.ledgerEntry.groupBy({
                by: ['entryType'],
                where,
                _count: true,
            }),
            prisma.ledgerEntry.count({
                where: { ...where, verified: true },
            }),
            prisma.ledgerEntry.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take: 10,
                include: {
                    ticket: {
                        select: { code: true },
                    },
                },
            }),
        ]);

        return {
            total,
            verified,
            unverified: total - verified,
            byType,
            recent,
        };
    }

    /**
     * Calculate hash for ledger entry
     */
    private calculateHash(
        ticketId: string,
        entryType: string,
        timestamp: number,
        data?: any
    ): string {
        const content = `${ticketId}:${entryType}:${timestamp}:${JSON.stringify(data || {})}`;
        return crypto.createHash('sha256').update(content).digest('hex');
    }

    /**
     * Create ledger entry manually (for admin purposes)
     */
    async createEntry(
        eventId: string,
        ticketId: string,
        entryType: string,
        data: any,
        userId: string
    ) {
        // Get previous entry for this ticket
        const previousEntry = await prisma.ledgerEntry.findFirst({
            where: { ticketId },
            orderBy: { createdAt: 'desc' },
        });

        const timestamp = Date.now();
        const currentHash = this.calculateHash(ticketId, entryType, timestamp, data);

        const entry = await prisma.ledgerEntry.create({
            data: {
                eventId,
                ticketId,
                entryType,
                previousHash: previousEntry?.currentHash || null,
                currentHash,
                data: {
                    ...data,
                    createdByAdmin: userId,
                },
            },
        });

        return entry;
    }
}

export const ledgerService = new LedgerService();

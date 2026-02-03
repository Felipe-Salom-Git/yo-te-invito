import { prisma } from '../lib/prisma';
import { AppError } from '../lib/errors';

export class ScannerService {
    /**
     * Validate ticket with atomic transaction
     * Critical: Must be atomic to prevent double validation
     */
    async validateTicket(
        scannerId: string,
        qrData?: string,
        ticketId?: string,
        location?: string
    ) {
        return await prisma.$transaction(
            async (tx) => {
                // Find ticket by QR data or ID
                let ticket;

                if (qrData) {
                    ticket = await tx.ticket.findUnique({
                        where: { qrData },
                        include: {
                            event: true,
                            tanda: true,
                            owner: true,
                        },
                    });
                } else if (ticketId) {
                    ticket = await tx.ticket.findUnique({
                        where: { id: ticketId },
                        include: {
                            event: true,
                            tanda: true,
                            owner: true,
                        },
                    });
                }

                if (!ticket) {
                    // Create failed scan log
                    await tx.scanLog.create({
                        data: {
                            ticketId: 'unknown',
                            eventId: 'unknown',
                            scannerId,
                            scanResult: 'invalid',
                            location,
                            notes: 'Ticket not found',
                        },
                    });

                    return {
                        success: false,
                        result: 'invalid',
                        message: 'Ticket not found',
                    };
                }

                // Check ticket status
                const scanResult = this.checkTicketStatus(ticket);

                if (!scanResult.canValidate) {
                    // Create scan log
                    await tx.scanLog.create({
                        data: {
                            ticketId: ticket.id,
                            eventId: ticket.eventId,
                            scannerId,
                            scanResult: scanResult.result,
                            location,
                            notes: scanResult.message,
                        },
                    });

                    return scanResult;
                }

                // ATOMIC: Update ticket status to EN_VALIDACION then VALIDADO
                await tx.ticket.update({
                    where: { id: ticket.id },
                    data: {
                        status: 'EN_VALIDACION',
                    },
                });

                const validated = await tx.ticket.update({
                    where: { id: ticket.id },
                    data: {
                        status: 'VALIDADO',
                        validatedAt: new Date(),
                        validatedBy: scannerId,
                    },
                });

                // Create successful scan log
                await tx.scanLog.create({
                    data: {
                        ticketId: ticket.id,
                        eventId: ticket.eventId,
                        scannerId,
                        scanResult: 'success',
                        location,
                        notes: 'Ticket validated successfully',
                    },
                });

                // Create ledger entry
                await tx.ledgerEntry.create({
                    data: {
                        eventId: ticket.eventId,
                        ticketId: ticket.id,
                        entryType: 'ticket_validated',
                        previousHash: null,
                        currentHash: this.generateHash(ticket.id, 'ticket_validated', Date.now()),
                        data: {
                            ticketCode: ticket.code,
                            scannerId,
                            location,
                            validatedAt: new Date().toISOString(),
                        },
                    },
                });

                return {
                    success: true,
                    result: 'success',
                    message: 'Ticket validated successfully',
                    ticket: {
                        code: ticket.code,
                        holderName: ticket.holderName,
                        holderDni: ticket.holderDni,
                        event: ticket.event.name,
                        tanda: ticket.tanda?.name,
                        validatedAt: validated.validatedAt,
                    },
                };
            },
            {
                isolationLevel: 'Serializable', // Highest isolation level
                maxWait: 5000, // Wait up to 5 seconds for transaction
                timeout: 10000, // Transaction timeout 10 seconds
            }
        );
    }

    /**
     * Search tickets by holder info
     */
    async searchTickets(dni?: string, name?: string, email?: string) {
        const where: any = {};

        if (dni) {
            where.holderDni = { contains: dni, mode: 'insensitive' };
        }

        if (name) {
            where.holderName = { contains: name, mode: 'insensitive' };
        }

        if (email) {
            where.holderEmail = { contains: email, mode: 'insensitive' };
        }

        const tickets = await prisma.ticket.findMany({
            where,
            include: {
                event: {
                    select: {
                        name: true,
                        venue: true,
                        startDate: true,
                    },
                },
                tanda: {
                    select: { name: true },
                },
            },
            take: 50, // Limit results
            orderBy: { createdAt: 'desc' },
        });

        return tickets;
    }

    /**
     * Get scan history for an event
     */
    async getScanHistory(eventId: string, limit: number = 100) {
        const scans = await prisma.scanLog.findMany({
            where: { eventId },
            include: {
                ticket: {
                    select: {
                        code: true,
                        holderName: true,
                        holderDni: true,
                    },
                },
                scanner: {
                    select: {
                        firstName: true,
                        lastName: true,
                    },
                },
            },
            orderBy: { scannedAt: 'desc' },
            take: limit,
        });

        return scans;
    }

    /**
     * Check ticket status and return validation result
     */
    private checkTicketStatus(ticket: any) {
        // Check if already validated
        if (ticket.status === 'VALIDADO') {
            return {
                success: false,
                result: 'already_used',
                message: `Ticket already validated at ${ticket.validatedAt?.toLocaleString()}`,
                canValidate: false,
            };
        }

        // Check if revoked
        if (ticket.status === 'REVOCADO') {
            return {
                success: false,
                result: 'revoked',
                message: 'Ticket has been revoked',
                canValidate: false,
            };
        }

        // Check if blocked
        if (ticket.status === 'BLOQUEADO') {
            return {
                success: false,
                result: 'blocked',
                message: 'Ticket is blocked',
                canValidate: false,
            };
        }

        // Check if anulado
        if (ticket.status === 'ANULADO') {
            return {
                success: false,
                result: 'cancelled',
                message: 'Ticket has been cancelled',
                canValidate: false,
            };
        }

        // Check if not active
        if (ticket.status !== 'ACTIVO') {
            return {
                success: false,
                result: 'not_active',
                message: `Ticket status is ${ticket.status}. Only ACTIVO tickets can be validated.`,
                canValidate: false,
            };
        }

        // Check if event has started (optional - remove if you want to allow early entry)
        const now = new Date();
        if (now < ticket.event.startDate) {
            return {
                success: false,
                result: 'too_early',
                message: `Event starts at ${ticket.event.startDate.toLocaleString()}`,
                canValidate: false,
            };
        }

        // Ticket is valid
        return {
            success: true,
            result: 'valid',
            message: 'Ticket is valid',
            canValidate: true,
        };
    }

    private generateHash(ticketId: string, action: string, timestamp: number): string {
        const crypto = require('crypto');
        return crypto
            .createHash('sha256')
            .update(`${ticketId}:${action}:${timestamp}`)
            .digest('hex');
    }
}

export const scannerService = new ScannerService();

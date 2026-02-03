import { prisma } from '../lib/prisma';
import { AppError } from '../lib/errors';

export class ResaleService {
    /**
     * List ticket for resale
     */
    async listTicket(userId: string, ticketId: string, price: number, expiresAt?: Date) {
        return await prisma.$transaction(async (tx) => {
            // Verify ticket ownership
            const ticket = await tx.ticket.findUnique({
                where: { id: ticketId },
                include: { event: true },
            });

            if (!ticket) {
                throw new AppError('Ticket not found', 404);
            }

            if (ticket.ownerId !== userId) {
                throw new AppError('You do not own this ticket', 403);
            }

            if (!ticket.isTransferable) {
                throw new AppError('This ticket is not transferable', 400);
            }

            if (ticket.status !== 'ACTIVO') {
                throw new AppError('Only active tickets can be listed for resale', 400);
            }

            // Check if already listed
            const existingListing = await tx.resaleListing.findUnique({
                where: { ticketId },
            });

            if (existingListing && existingListing.status === 'AVAILABLE') {
                throw new AppError('Ticket is already listed for resale', 400);
            }

            // Create or update listing
            const listing = await tx.resaleListing.upsert({
                where: { ticketId },
                create: {
                    ticketId,
                    sellerId: userId,
                    price,
                    currency: ticket.currency,
                    status: 'AVAILABLE',
                    expiresAt: expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
                },
                update: {
                    price,
                    status: 'AVAILABLE',
                    expiresAt: expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                },
                include: {
                    ticket: {
                        include: {
                            event: true,
                            tanda: true,
                        },
                    },
                },
            });

            return listing;
        });
    }

    /**
     * Get available resale listings
     */
    async getAvailableListings(eventId?: string) {
        const where: any = {
            status: 'AVAILABLE',
            expiresAt: { gt: new Date() },
        };

        if (eventId) {
            where.ticket = { eventId };
        }

        const listings = await prisma.resaleListing.findMany({
            where,
            include: {
                ticket: {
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
                },
                seller: {
                    select: {
                        firstName: true,
                        lastName: true,
                    },
                },
            },
            orderBy: { listedAt: 'desc' },
        });

        return listings;
    }

    /**
     * Buy resale listing (atomic transaction)
     */
    async buyListing(listingId: string, buyerId: string, buyerData: any) {
        return await prisma.$transaction(async (tx) => {
            const listing = await tx.resaleListing.findUnique({
                where: { id: listingId },
                include: {
                    ticket: {
                        include: { event: true },
                    },
                    seller: true,
                },
            });

            if (!listing) {
                throw new AppError('Listing not found', 404);
            }

            if (listing.status !== 'AVAILABLE') {
                throw new AppError('Listing is not available', 400);
            }

            if (listing.sellerId === buyerId) {
                throw new AppError('You cannot buy your own listing', 400);
            }

            if (new Date() > listing.expiresAt!) {
                throw new AppError('Listing has expired', 400);
            }

            // Check if event is still valid
            if (listing.ticket.event.startDate < new Date()) {
                throw new AppError('Event has already started or passed', 400);
            }

            // Update listing
            await tx.resaleListing.update({
                where: { id: listingId },
                data: {
                    status: 'SOLD',
                    buyerId,
                    soldAt: new Date(),
                },
            });

            // Transfer ticket ownership
            const updatedTicket = await tx.ticket.update({
                where: { id: listing.ticketId },
                data: {
                    ownerId: buyerId,
                    holderName: `${buyerData.firstName} ${buyerData.lastName}`,
                    holderEmail: buyerData.email,
                    holderDni: buyerData.dni,
                },
            });

            // Create ledger entry
            await tx.ledgerEntry.create({
                data: {
                    eventId: listing.ticket.eventId,
                    ticketId: listing.ticket.id,
                    entryType: 'ticket_transferred',
                    previousHash: null,
                    currentHash: this.generateHash(
                        listing.ticket.id,
                        'ticket_transferred',
                        Date.now()
                    ),
                    data: {
                        ticketCode: listing.ticket.code,
                        fromUserId: listing.sellerId,
                        toUserId: buyerId,
                        resalePrice: listing.price.toString(),
                        listingId,
                    },
                },
            });

            return {
                listing,
                ticket: updatedTicket,
                message: 'Ticket purchased successfully',
            };
        });
    }

    /**
     * Cancel listing
     */
    async cancelListing(userId: string, listingId: string) {
        const listing = await prisma.resaleListing.findUnique({
            where: { id: listingId },
        });

        if (!listing) {
            throw new AppError('Listing not found', 404);
        }

        if (listing.sellerId !== userId) {
            throw new AppError('You can only cancel your own listings', 403);
        }

        if (listing.status !== 'AVAILABLE') {
            throw new AppError('Only available listings can be cancelled', 400);
        }

        const updated = await prisma.resaleListing.update({
            where: { id: listingId },
            data: { status: 'CANCELLED' },
        });

        return updated;
    }

    private generateHash(ticketId: string, action: string, timestamp: number): string {
        const crypto = require('crypto');
        return crypto
            .createHash('sha256')
            .update(`${ticketId}:${action}:${timestamp}`)
            .digest('hex');
    }
}

export const resaleService = new ResaleService();

import { prisma } from '../lib/prisma';
import { AppError } from '../lib/errors';
import { UserRole } from '@prisma/client';

export class EventService {
    /**
     * Get public events (published and active)
     */
    async getPublicEvents(filters?: {
        city?: string;
        minDate?: Date;
        maxDate?: Date;
        page?: number;
        limit?: number;
    }) {
        const page = filters?.page || 1;
        const limit = filters?.limit || 10;
        const skip = (page - 1) * limit;

        const where = {
            isPublished: true,
            isActive: true,
            startDate: {
                ...(filters?.minDate && { gte: filters.minDate }),
                ...(filters?.maxDate && { lte: filters.maxDate }),
            },
            ...(filters?.city && { city: filters.city }),
        };

        const [events, total] = await Promise.all([
            prisma.event.findMany({
                where,
                include: {
                    tandas: {
                        where: {
                            isActive: true,
                            saleStart: { lte: new Date() },
                            saleEnd: { gte: new Date() },
                        },
                        orderBy: { order: 'asc' },
                    },
                    createdBy: {
                        select: {
                            firstName: true,
                            lastName: true,
                        },
                    },
                },
                orderBy: { startDate: 'asc' },
                skip,
                take: limit,
            }),
            prisma.event.count({ where }),
        ]);

        return { events, total, page, limit };
    }

    /**
     * Get single public event
     */
    async getPublicEventById(id: string) {
        const event = await prisma.event.findFirst({
            where: {
                id,
                isPublished: true,
                isActive: true,
            },
            include: {
                tandas: {
                    where: { isActive: true },
                    orderBy: { order: 'asc' },
                },
                createdBy: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });

        if (!event) {
            throw new AppError('Event not found', 404);
        }

        return event;
    }

    /**
     * Get events by role
     */
    async getEvents(userId: string, role: UserRole, filters?: any) {
        const where: any = {};

        // PRODUCTORA only sees their own events
        if (role === UserRole.PRODUCTORA) {
            where.createdById = userId;
        }

        // Apply filters
        if (filters?.isActive !== undefined) where.isActive = filters.isActive;
        if (filters?.isPublished !== undefined) where.isPublished = filters.isPublished;
        if (filters?.city) where.city = filters.city;

        const events = await prisma.event.findMany({
            where,
            include: {
                tandas: true,
                createdBy: {
                    select: { firstName: true, lastName: true, email: true },
                },
                _count: {
                    select: { tickets: true },
                },
            },
            orderBy: { startDate: 'desc' },
        });

        return events;
    }

    /**
     * Create event (PRODUCTORA or ADMIN)
     */
    async createEvent(userId: string, data: any) {
        const event = await prisma.event.create({
            data: {
                ...data,
                createdById: userId,
                startDate: new Date(data.startDate),
                endDate: data.endDate ? new Date(data.endDate) : null,
            },
            include: {
                createdBy: {
                    select: { firstName: true, lastName: true },
                },
            },
        });

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId,
                action: 'event_created',
                entity: 'event',
                entityId: event.id,
                newValue: { name: event.name, venue: event.venue },
            },
        });

        return event;
    }

    /**
     * Approve event (ADMIN only)
     */
    async approveEvent(userId: string, eventId: string) {
        const event = await prisma.event.findUnique({
            where: { id: eventId },
        });

        if (!event) {
            throw new AppError('Event not found', 404);
        }

        if (event.isPublished) {
            throw new AppError('Event is already approved', 400);
        }

        const updated = await prisma.event.update({
            where: { id: eventId },
            data: { isPublished: true },
        });

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId,
                action: 'event_approved',
                entity: 'event',
                entityId: eventId,
                oldValue: { isPublished: false },
                newValue: { isPublished: true },
            },
        });

        return updated;
    }

    /**
     * Pause event (ADMIN only)
     */
    async pauseEvent(userId: string, eventId: string) {
        const event = await prisma.event.findUnique({
            where: { id: eventId },
        });

        if (!event) {
            throw new AppError('Event not found', 404);
        }

        const updated = await prisma.event.update({
            where: { id: eventId },
            data: { isActive: false },
        });

        await prisma.auditLog.create({
            data: {
                userId,
                action: 'event_paused',
                entity: 'event',
                entityId: eventId,
                oldValue: { isActive: true },
                newValue: { isActive: false },
            },
        });

        return updated;
    }

    /**
     * Cancel event (ADMIN only)
     */
    async cancelEvent(userId: string, eventId: string, reason: string) {
        const event = await prisma.event.findUnique({
            where: { id: eventId },
            include: { tickets: true },
        });

        if (!event) {
            throw new AppError('Event not found', 404);
        }

        // Mark event as inactive and unpublished
        const updated = await prisma.event.update({
            where: { id: eventId },
            data: {
                isActive: false,
                isPublished: false,
            },
        });

        // Revoke all active tickets
        await prisma.ticket.updateMany({
            where: {
                eventId,
                status: { in: ['ACTIVO', 'EMITIDO'] },
            },
            data: { status: 'REVOCADO' },
        });

        await prisma.auditLog.create({
            data: {
                userId,
                action: 'event_cancelled',
                entity: 'event',
                entityId: eventId,
                reason,
                oldValue: { isActive: event.isActive, isPublished: event.isPublished },
                newValue: { isActive: false, isPublished: false },
            },
        });

        return updated;
    }
}

export const eventService = new EventService();

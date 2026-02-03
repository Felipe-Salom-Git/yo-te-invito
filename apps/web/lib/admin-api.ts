/**
 * Admin & Productora API helpers
 */

import { api } from './api';
import type { Event } from '@repo/shared/types';

/**
 * Events API
 */
export const eventsApi = {
    /**
     * Get all events (admin sees all, productora sees theirs)
     */
    async getEvents(filters?: { status?: string }): Promise<Event[]> {
        const queryParams = filters?.status ? `?status=${filters.status}` : '';
        const response = await api.get<Event[]>(`/events${queryParams}`);
        return response.success && response.data ? response.data : [];
    },

    /**
     * Create event (productora or admin)
     */
    async createEvent(data: {
        name: string;
        description: string;
        date: string;
        location: string;
        capacity: number;
        category?: string;
        imageUrl?: string;
    }): Promise<{ success: boolean; data?: Event; error?: string }> {
        return await api.post<Event>('/events', data);
    },

    /**
     * Approve event (admin only)
     */
    async approveEvent(eventId: string): Promise<{ success: boolean; error?: string }> {
        return await api.post(`/events/${eventId}/approve`);
    },

    /**
     * Pause event (admin only)
     */
    async pauseEvent(eventId: string): Promise<{ success: boolean; error?: string }> {
        return await api.post(`/events/${eventId}/pause`);
    },

    /**
     * Cancel event (admin only)
     */
    async cancelEvent(
        eventId: string,
        reason?: string
    ): Promise<{ success: boolean; error?: string }> {
        return await api.post(`/events/${eventId}/cancel`, { reason });
    },
};

/**
 * Tickets API
 */
export const ticketsApi = {
    /**
     * Get tickets (admin sees all, productora sees their events' tickets)
     */
    async getTickets(filters?: { eventId?: string }): Promise<any[]> {
        const queryParams = filters?.eventId ? `?eventId=${filters.eventId}` : '';
        const response = await api.get<any[]>(`/tickets${queryParams}`);
        return response.success && response.data ? response.data : [];
    },

    /**
     * Revoke ticket (admin or productora)
     */
    async revokeTicket(
        ticketId: string,
        reason?: string
    ): Promise<{ success: boolean; error?: string }> {
        return await api.post(`/tickets/${ticketId}/revoke`, { reason });
    },
};

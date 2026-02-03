/**
 * Events API client and mock data
 */

import { api } from './api';
import type { Event } from '@repo/shared/types';

/**
 * Mock events for development (fallback if API fails)
 */
export const MOCK_EVENTS: Event[] = [
    {
        id: '1',
        name: 'Fiesta Electrónica 2026',
        description: 'La mejor fiesta electrónica del año con los mejores DJs internacionales',
        date: '2026-03-15T22:00:00.000Z' as any,
        location: 'Club Niceto, Buenos Aires',
        capacity: 1000,
        status: 'publicado',
        imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
        category: 'Música',
        featured: true,
        productoraId: 'prod-1',
        createdAt: new Date().toISOString() as any,
        updatedAt: new Date().toISOString() as any,
    },
    {
        id: '2',
        name: 'Tech Summit Argentina 2026',
        description: 'Conferencia de tecnología con speakers internacionales',
        date: '2026-04-10T09:00:00.000Z' as any,
        location: 'Centro de Convenciones, CABA',
        capacity: 2000,
        status: 'publicado',
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        category: 'Tecnología',
        featured: true,
        productoraId: 'prod-1',
        createdAt: new Date().toISOString() as any,
        updatedAt: new Date().toISOString() as any,
    },
    {
        id: '3',
        name: 'Stand Up Comedy Night',
        description: 'Una noche de risas con los mejores comediantes del país',
        date: '2026-04-20T20:00:00.000Z' as any,
        location: 'Teatro Colón',
        capacity: 500,
        status: 'publicado',
        imageUrl: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800',
        category: 'Comedia',
        featured: false,
        productoraId: 'prod-2',
        createdAt: new Date().toISOString() as any,
        updatedAt: new Date().toISOString() as any,
    },
    {
        id: '4',
        name: 'Festival de Rock Argentino',
        description: 'Festival con las mejores bandas de rock nacional',
        date: '2026-05-10T18:00:00.000Z' as any,
        location: 'Estadio Obras',
        capacity: 3000,
        status: 'pendiente',
        imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800',
        category: 'Música',
        featured: false,
        productoraId: 'prod-2',
        createdAt: new Date().toISOString() as any,
        updatedAt: new Date().toISOString() as any,
    },
    {
        id: '5',
        name: 'Expo Arte Contemporáneo',
        description: 'Exhibición de arte contemporáneo con artistas locales',
        date: '2026-06-01T10:00:00.000Z' as any,
        location: 'Museo MALBA',
        capacity: 300,
        status: 'publicado',
        imageUrl: 'https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800',
        category: 'Arte',
        featured: true,
        productoraId: 'prod-1',
        createdAt: new Date().toISOString() as any,
        updatedAt: new Date().toISOString() as any,
    },
    {
        id: '6',
        name: 'Torneo de Gaming',
        description: 'Competencia de esports con premios increíbles',
        date: '2026-06-15T14:00:00.000Z' as any,
        location: 'Arena Gaming Center',
        capacity: 800,
        status: 'publicado',
        imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800',
        category: 'Deportes',
        featured: false,
        productoraId: 'prod-1',
        createdAt: new Date().toISOString() as any,
        updatedAt: new Date().toISOString() as any,
    },
];

/**
 * Fetch public events from API
 * Falls back to mock data if API fails
 */
export async function getPublicEvents(): Promise<Event[]> {
    // For now, return MOCK_EVENTS directly until PostgreSQL is configured
    // Uncomment the API call below once backend is fully set up
    return MOCK_EVENTS;
    
    /* TODO: Enable once PostgreSQL is configured
    try {
        const response = await api.get<Event[]>('/events/public');

        if (response.success && response.data) {
            return response.data;
        }

        // Fallback to mock
        console.warn('API failed, using mock events');
        return MOCK_EVENTS;
    } catch (error) {
        console.error('Failed to fetch events:', error);
        return MOCK_EVENTS;
    }
    */
}

/**
 * Fetch single event by ID
 */
export async function getEventById(id: string): Promise<Event | null> {
    // For now, use MOCK_EVENTS directly until PostgreSQL is configured
    const mockEvent = MOCK_EVENTS.find((e) => e.id === id);
    return mockEvent || null;
    
    /* TODO: Enable once PostgreSQL is configured
    try {
        const response = await api.get<Event>(`/events/${id}/public`);

        if (response.success && response.data) {
            return response.data;
        }

        // Fallback to mock
        const mockEvent = MOCK_EVENTS.find((e) => e.id === id);
        return mockEvent || null;
    } catch (error) {
        console.error('Failed to fetch event:', error);
        const mockEvent = MOCK_EVENTS.find((e) => e.id === id);
        return mockEvent || null;
    }
    */
}

/**
 * Get featured events
 */
export function getFeaturedEvents(events: Event[]): Event[] {
    return events.filter((e) => e.featured && e.status === 'publicado');
}

/**
 * Get upcoming events (next 30 days)
 */
export function getUpcomingEvents(events: Event[]): Event[] {
    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);

    return events
        .filter((e) => {
            const eventDate = new Date(e.date);
            return (
                e.status === 'publicado' &&
                eventDate >= now &&
                eventDate <= thirtyDaysFromNow
            );
        })
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

/**
 * Get events grouped by category
 */
export function getEventsByCategory(events: Event[]): Record<string, Event[]> {
    const published = events.filter((e) => e.status === 'publicado');
    const grouped: Record<string, Event[]> = {};

    published.forEach((event) => {
        const category = event.category || 'Otros';
        if (!grouped[category]) {
            grouped[category] = [];
        }
        grouped[category].push(event);
    });

    return grouped;
}

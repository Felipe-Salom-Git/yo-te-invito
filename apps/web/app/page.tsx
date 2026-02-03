'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/auth.store';
import {
    getPublicEvents,
    getFeaturedEvents,
    getUpcomingEvents,
    getEventsByCategory,
} from '@/lib/events';
import { HeroEvent } from '@/components/hero-event';
import { EventCarousel } from '@/components/event-carousel';
import type { Event } from '@repo/shared/types';

export default function Home() {
    const { user, isAuthenticated, logout } = useAuthStore();
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadEvents() {
            setLoading(true);
            const data = await getPublicEvents();
            setEvents(data);
            setLoading(false);
        }
        loadEvents();
    }, []);

    const featuredEvents = getFeaturedEvents(events);
    const upcomingEvents = getUpcomingEvents(events);
    const eventsByCategory = getEventsByCategory(events);

    // Hero event (first featured or first event)
    const heroEvent = featuredEvents[0] || events[0] || null;

    return (
        <main className="min-h-screen bg-black">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="text-2xl font-bold text-white">
                            Yo Te Invito
                        </Link>

                        <nav className="flex items-center gap-6">
                            <Link
                                href="/"
                                className="text-white hover:text-purple-400 transition font-medium"
                            >
                                Inicio
                            </Link>
                            <Link
                                href="/eventos"
                                className="text-white hover:text-purple-400 transition font-medium"
                            >
                                Eventos
                            </Link>

                            {isAuthenticated && user ? (
                                <>
                                    <span className="text-gray-400 text-sm">
                                        {user.firstName}
                                    </span>

                                    {user.role === 'ADMIN' && (
                                        <Link
                                            href="/admin"
                                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
                                        >
                                            Admin
                                        </Link>
                                    )}

                                    {user.role === 'PRODUCTORA' && (
                                        <Link
                                            href="/productora"
                                            className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition"
                                        >
                                            Productora
                                        </Link>
                                    )}

                                    <button
                                        onClick={logout}
                                        className="px-4 py-2 text-sm font-medium text-white bg-gray-800 rounded-lg hover:bg-gray-700 transition"
                                    >
                                        Salir
                                    </button>
                                </>
                            ) : (
                                <Link
                                    href="/login"
                                    className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition"
                                >
                                    Iniciar Sesión
                                </Link>
                            )}
                        </nav>
                    </div>
                </div>
            </header>

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto"></div>
                        <p className="mt-4 text-white">Cargando eventos...</p>
                    </div>
                </div>
            )}

            {/* Content */}
            {!loading && (
                <>
                    {/* Hero Section */}
                    {heroEvent && heroEvent.id && heroEvent.date && (
                        <HeroEvent event={heroEvent} />
                    )}

                    {/* Carousels */}
                    <div className="relative -mt-32 z-10 pb-16">
                        {/* Featured Events */}
                        {featuredEvents.length > 0 && (
                            <EventCarousel title="⭐ Destacados" events={featuredEvents} />
                        )}

                        {/* Upcoming Events */}
                        {upcomingEvents.length > 0 && (
                            <EventCarousel
                                title="📅 Próximos Eventos"
                                events={upcomingEvents}
                            />
                        )}

                        {/* Events by Category */}
                        {Object.entries(eventsByCategory).map(([category, categoryEvents]) => (
                            <EventCarousel
                                key={category}
                                title={`${getCategoryIcon(category)} ${category}`}
                                events={categoryEvents}
                            />
                        ))}
                    </div>

                    {/* Empty State */}
                    {events.length === 0 && (
                        <div className="flex items-center justify-center min-h-[60vh]">
                            <div className="text-center">
                                <p className="text-6xl mb-4">🎉</p>
                                <h2 className="text-2xl font-bold text-white mb-2">
                                    No hay eventos disponibles
                                </h2>
                                <p className="text-gray-400">
                                    Vuelve pronto para ver los próximos eventos
                                </p>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Footer */}
            <footer className="bg-black border-t border-gray-800 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center text-gray-500 text-sm">
                        <p>© 2026 Yo Te Invito. Todos los derechos reservados.</p>
                        <p className="mt-2">
                            Plataforma de gestión y venta de entradas para eventos
                        </p>
                    </div>
                </div>
            </footer>
        </main>
    );
}

/**
 * Get category icon
 */
function getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
        Música: '🎵',
        Tecnología: '💻',
        Comedia: '😂',
        Arte: '🎨',
        Deportes: '⚽',
        Teatro: '🎭',
        Cine: '🎬',
        Otros: '🎉',
    };
    return icons[category] || '🎉';
}

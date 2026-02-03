'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { getEventById, getPublicEvents, getFeaturedEvents } from '@/lib/events';
import { EventCarousel } from '@/components/event-carousel';
import type { Event } from '@repo/shared/types';

export default function EventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [event, setEvent] = useState<Event | null>(null);
    const [relatedEvents, setRelatedEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    const eventId = params?.id as string;

    useEffect(() => {
        async function loadEvent() {
            if (!eventId) return;

            setLoading(true);
            const data = await getEventById(eventId);
            setEvent(data);

            // Load related events (same category or featured)
            const allEvents = await getPublicEvents();
            const related = data
                ? allEvents.filter(
                      (e) =>
                          e.id !== data.id &&
                          (e.category === data.category || e.featured) &&
                          e.status === 'publicado'
                  )
                : getFeaturedEvents(allEvents);
            setRelatedEvents(related.slice(0, 6));

            setLoading(false);
        }

        loadEvent();
    }, [eventId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto"></div>
                    <p className="mt-4 text-white">Cargando evento...</p>
                </div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-center">
                    <p className="text-6xl mb-4">😕</p>
                    <h2 className="text-2xl font-bold text-white mb-4">Evento no encontrado</h2>
                    <Link
                        href="/"
                        className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                    >
                        Volver al inicio
                    </Link>
                </div>
            </div>
        );
    }

    const eventDate = new Date(event.date);
    
    // Validate date
    let formattedDate = 'Fecha por confirmar';
    let formattedTime = '--:--';
    
    if (!isNaN(eventDate.getTime())) {
        formattedDate = format(eventDate, "EEEE d 'de' MMMM, yyyy", { locale: es });
        formattedTime = format(eventDate, 'HH:mm', { locale: es });
    } else {
        console.error('Invalid date for event:', event);
    }

    return (
        <main className="min-h-screen bg-black">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="text-2xl font-bold text-white">
                            Yo Te Invito
                        </Link>
                        <button
                            onClick={() => router.back()}
                            className="px-4 py-2 text-white hover:text-purple-400 transition"
                        >
                            ← Volver
                        </button>
                    </div>
                </div>
            </header>

            <div className="pt-20">
                {/* Hero Section */}
                <div className="relative w-full h-[60vh] min-h-[400px] overflow-hidden">
                    {/* Background Image */}
                    <div className="absolute inset-0">
                        {event.imageUrl ? (
                            <img
                                src={event.imageUrl}
                                alt={event.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-900 via-blue-900 to-black" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                    </div>

                    {/* Badges */}
                    <div className="absolute top-8 left-8 flex gap-2">
                        {event.category && (
                            <span className="px-4 py-2 bg-purple-600 text-white text-sm font-bold rounded-full">
                                {event.category}
                            </span>
                        )}
                        {event.featured && (
                            <span className="px-4 py-2 bg-yellow-500 text-black text-sm font-bold rounded-full">
                                ⭐ Destacado
                            </span>
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-32 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Title */}
                            <h1 className="text-white text-4xl md:text-5xl font-bold">
                                {event.name}
                            </h1>

                            {/* Description */}
                            <div className="bg-gray-900/80 backdrop-blur-sm p-6 rounded-lg">
                                <h2 className="text-white text-xl font-semibold mb-3">
                                    Descripción
                                </h2>
                                <p className="text-gray-300 text-lg leading-relaxed">
                                    {event.description}
                                </p>
                            </div>

                            {/* Event Info */}
                            <div className="bg-gray-900/80 backdrop-blur-sm p-6 rounded-lg space-y-4">
                                <h2 className="text-white text-xl font-semibold mb-4">
                                    Información del Evento
                                </h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">📅</span>
                                        <div>
                                            <p className="text-gray-400 text-sm">Fecha</p>
                                            <p className="text-white font-medium capitalize">
                                                {formattedDate}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">⏰</span>
                                        <div>
                                            <p className="text-gray-400 text-sm">Hora</p>
                                            <p className="text-white font-medium">
                                                {formattedTime} hs
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">📍</span>
                                        <div>
                                            <p className="text-gray-400 text-sm">Ubicación</p>
                                            <p className="text-white font-medium">
                                                {event.location}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">👥</span>
                                        <div>
                                            <p className="text-gray-400 text-sm">Capacidad</p>
                                            <p className="text-white font-medium">
                                                {event.capacity.toLocaleString()} personas
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar - Purchase */}
                        <div className="lg:col-span-1">
                            <div className="bg-gray-900/80 backdrop-blur-sm p-6 rounded-lg sticky top-24">
                                <h3 className="text-white text-2xl font-bold mb-4">
                                    Comprar Entradas
                                </h3>

                                {/* Placeholder Ticket Types */}
                                <div className="space-y-3 mb-6">
                                    <div className="p-4 bg-gray-800 rounded-lg">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-white font-medium">
                                                Entrada General
                                            </span>
                                            <span className="text-purple-400 font-bold">
                                                $8.000
                                            </span>
                                        </div>
                                        <p className="text-gray-400 text-sm">
                                            Acceso general al evento
                                        </p>
                                    </div>

                                    <div className="p-4 bg-gray-800 rounded-lg">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-white font-medium">VIP</span>
                                            <span className="text-purple-400 font-bold">
                                                $15.000
                                            </span>
                                        </div>
                                        <p className="text-gray-400 text-sm">
                                            Acceso preferencial + beneficios
                                        </p>
                                    </div>
                                </div>

                                {/* CTA Button */}
                                <button className="w-full py-4 bg-purple-600 text-white font-bold text-lg rounded-lg hover:bg-purple-700 transition-all hover:scale-105 mb-4">
                                    🎫 Comprar Ahora
                                </button>

                                <p className="text-gray-400 text-sm text-center">
                                    El flujo de compra estará disponible próximamente
                                </p>

                                {/* Info */}
                                <div className="mt-6 pt-6 border-t border-gray-700 space-y-2 text-sm">
                                    <div className="flex items-center gap-2 text-gray-300">
                                        <span>✓</span>
                                        <span>Tickets digitales con QR</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-300">
                                        <span>✓</span>
                                        <span>Validación instantánea</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-300">
                                        <span>✓</span>
                                        <span>Reventa segura disponible</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Related Events */}
                    {relatedEvents.length > 0 && (
                        <div className="mt-16">
                            <EventCarousel
                                title="Eventos Relacionados"
                                events={relatedEvents}
                            />
                        </div>
                    )}
                </div>

                {/* Footer */}
                <footer className="bg-black border-t border-gray-800 py-8 mt-16">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center text-gray-500 text-sm">
                            <p>© 2026 Yo Te Invito. Todos los derechos reservados.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </main>
    );
}

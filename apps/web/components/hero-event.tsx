'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import type { Event } from '@repo/shared/types';

interface HeroEventProps {
    event: Event;
}

/**
 * Hero Event - Netflix-style hero banner
 */
export function HeroEvent({ event }: HeroEventProps) {
    // Validate event object
    if (!event || !event.id || !event.name || !event.date) {
        console.error('Invalid or incomplete event:', event);
        return null;
    }

    const eventDate = new Date(event.date);
    
    // Validate date
    if (isNaN(eventDate.getTime())) {
        console.error('Invalid date for event:', event);
        return null;
    }
    
    const formattedDate = format(eventDate, "d 'de' MMMM, yyyy", { locale: es });
    const formattedTime = format(eventDate, 'HH:mm', { locale: es });

    return (
        <div className="relative w-full h-[70vh] min-h-[500px] overflow-hidden">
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

                {/* Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent" />
            </div>

            {/* Content */}
            <div className="relative h-full flex items-end pb-24 px-4 md:px-8 lg:px-16">
                <div className="max-w-3xl">
                    {/* Category Badge */}
                    {event.category && (
                        <div className="mb-4">
                            <span className="px-4 py-2 bg-purple-600 text-white text-sm font-bold rounded-full">
                                {event.category}
                            </span>
                        </div>
                    )}

                    {/* Featured Badge */}
                    {event.featured && (
                        <div className="mb-4">
                            <span className="px-4 py-2 bg-yellow-500 text-black text-sm font-bold rounded-full">
                                ⭐ Destacado
                            </span>
                        </div>
                    )}

                    {/* Title */}
                    <h1 className="text-white text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg">
                        {event.name}
                    </h1>

                    {/* Description */}
                    <p className="text-gray-200 text-lg md:text-xl mb-6 line-clamp-3 max-w-2xl">
                        {event.description}
                    </p>

                    {/* Meta Info */}
                    <div className="flex flex-wrap gap-6 text-gray-300 text-sm md:text-base mb-8">
                        <div className="flex items-center gap-2">
                            <span className="text-xl">📅</span>
                            <span>
                                {formattedDate} • {formattedTime}hs
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl">📍</span>
                            <span>{event.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl">👥</span>
                            <span>Capacidad: {event.capacity.toLocaleString()}</span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-4">
                        <Link
                            href={`/eventos/${event.id}`}
                            className="px-8 py-4 bg-white text-black font-bold text-lg rounded-lg hover:bg-gray-200 transition-all shadow-lg hover:scale-105"
                        >
                            ▶ Ver Detalles
                        </Link>
                        <button className="px-8 py-4 bg-gray-800/80 text-white font-bold text-lg rounded-lg hover:bg-gray-700/80 transition-all backdrop-blur-sm">
                            ℹ Más Info
                        </button>
                    </div>
                </div>
            </div>

            {/* Fade to Content */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent" />
        </div>
    );
}

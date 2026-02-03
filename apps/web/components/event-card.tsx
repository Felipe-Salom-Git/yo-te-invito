'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import type { Event } from '@repo/shared/types';

interface EventCardProps {
    event: Event;
}

/**
 * Event Card - Netflix-style card with hover overlay
 */
export function EventCard({ event }: EventCardProps) {
    // Validate event object
    if (!event || !event.id || !event.name || !event.date) {
        return null;
    }

    const eventDate = new Date(event.date);
    
    // Validate date
    if (isNaN(eventDate.getTime())) {
        return null;
    }
    
    const formattedDate = format(eventDate, "d 'de' MMMM, yyyy", { locale: es });
    const formattedTime = format(eventDate, 'HH:mm', { locale: es });

    return (
        <Link
            href={`/eventos/${event.id}`}
            className="group relative flex-shrink-0 w-[280px] h-[420px] rounded-lg overflow-hidden bg-gray-900 transition-all duration-300 hover:scale-105 hover:z-10 cursor-pointer"
        >
            {/* Image */}
            <div className="absolute inset-0">
                {event.imageUrl ? (
                    <img
                        src={event.imageUrl}
                        alt={event.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center">
                        <span className="text-6xl">🎉</span>
                    </div>
                )}

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
            </div>

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-end p-5">
                {/* Category Badge */}
                {event.category && (
                    <div className="mb-2">
                        <span className="px-2 py-1 bg-purple-600/80 text-white text-xs font-medium rounded">
                            {event.category}
                        </span>
                    </div>
                )}

                {/* Title */}
                <h3 className="text-white font-bold text-lg mb-2 line-clamp-2 group-hover:text-purple-300 transition-colors">
                    {event.name}
                </h3>

                {/* Date & Location */}
                <div className="space-y-1 text-gray-300 text-sm mb-3">
                    <p className="flex items-center gap-2">
                        <span>📅</span>
                        <span>
                            {formattedDate} • {formattedTime}hs
                        </span>
                    </p>
                    <p className="flex items-center gap-2 line-clamp-1">
                        <span>📍</span>
                        <span>{event.location}</span>
                    </p>
                </div>

                {/* Description (visible on hover) */}
                <p className="text-gray-400 text-sm line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity mb-3">
                    {event.description}
                </p>

                {/* CTA (visible on hover) */}
                <button className="w-full py-2 bg-purple-600 text-white font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-purple-700">
                    Ver Detalles
                </button>

                {/* Featured Badge */}
                {event.featured && (
                    <div className="absolute top-4 right-4">
                        <span className="px-2 py-1 bg-yellow-500 text-black text-xs font-bold rounded">
                            ⭐ Destacado
                        </span>
                    </div>
                )}
            </div>
        </Link>
    );
}

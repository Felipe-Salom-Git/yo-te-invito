import Link from "next/link";
import { Event } from "@/types";
import Button from "@/components/ui/Button";

interface HeroEventProps {
    event: Event;
}

export default function HeroEvent({ event }: HeroEventProps) {
    return (
        <div className="relative w-full h-[85vh] md:h-[95vh] text-white">
            {/* Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url(${event.image || '/placeholder-hero.jpg'})` }}
            >
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
            </div>

            {/* Content */}
            <div className="absolute inset-0 flex items-center">
                <div className="container mx-auto px-4 md:px-12">
                    <div className="max-w-2xl space-y-6 animate-slide-up">
                        {/* Featured Badge */}
                        <div className="flex items-center space-x-2">
                            <span className="bg-primary-600 text-white text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                                Destacado
                            </span>
                            {event.featured && (
                                <span className="text-gray-300 text-sm font-medium tracking-wide uppercase">
                                    #{event.category?.toUpperCase()}
                                </span>
                            )}
                        </div>

                        {/* Title */}
                        <h1 className="text-5xl md:text-7xl font-bold leading-tight drop-shadow-lg">
                            {event.name}
                        </h1>

                        {/* Meta Info */}
                        <div className="flex items-center space-x-6 text-lg md:text-xl text-gray-200">
                            <span className="font-medium text-success-400">98% Coincidencia</span>
                            <span>{new Date(event.date).getFullYear()}</span>
                            <span>{event.capacity > 500 ? "Gran Evento" : "Íntimo"}</span>
                        </div>

                        {/* Description */}
                        <p className="text-lg md:text-xl text-gray-300 line-clamp-3 drop-shadow-md max-w-xl">
                            {event.description}
                        </p>

                        {/* CTAs */}
                        <div className="flex items-center space-x-4 pt-4">
                            <Link href={`/eventos/${event.id}`}>
                                <Button variant="primary" size="lg" className="px-8 font-bold text-lg">
                                    <div className="flex items-center space-x-2">
                                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M8 5v14l11-7z" />
                                        </svg>
                                        <span>Ver Evento</span>
                                    </div>
                                </Button>
                            </Link>

                            <Link href={`/eventos/${event.id}#tickets`}>
                                <Button variant="secondary" size="lg" className="px-8 font-bold text-lg bg-gray-500/30 hover:bg-gray-500/40 text-white backdrop-blur-sm border-none">
                                    <div className="flex items-center space-x-2">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>Más Información</span>
                                    </div>
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

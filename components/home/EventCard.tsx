import Link from "next/link";
import { Event } from "@/types";
import { formatDateShort } from "@/lib/utils";
import Badge from "@/components/ui/Badge";

interface EventCardProps {
    event: Event;
}

export default function EventCard({ event }: EventCardProps) {
    const isSoldOut = event.capacity - event.tandas.reduce((acc, t) => acc + t.sold, 0) === 0;
    const isLastTickets = !isSoldOut && event.capacity - event.tandas.reduce((acc, t) => acc + t.sold, 0) < 50;

    return (
        <Link href={`/eventos/${event.id}`} className="block group relative w-full aspect-video">
            <div className="relative w-full h-full rounded-md overflow-hidden transition-all duration-300 md:group-hover:scale-110 md:group-hover:z-10 md:group-hover:shadow-2xl">
                {/* Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${event.image || '/placeholder-event.jpg'})` }}
                />

                {/* Gradient Overlay (Always visible on mobile, hover on desktop) */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-60 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300" />

                {/* Content Overlay */}
                <div className="absolute inset-x-0 bottom-0 p-4 translate-y-0 md:translate-y-4 md:group-hover:translate-y-0 transition-transform duration-300">
                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 delay-75">
                        {isSoldOut && <Badge variant="danger">Sold Out</Badge>}
                        {isLastTickets && <Badge variant="warning">Últimas Entradas</Badge>}
                        {event.status === "proximamente" && <Badge variant="info">Próximamente</Badge>}
                        <Badge className="bg-white/20 text-white backdrop-blur-sm border-none">
                            {event.category}
                        </Badge>
                    </div>

                    <h3 className="text-white font-bold text-lg md:text-xl truncate drop-shadow-md">
                        {event.name}
                    </h3>

                    <div className="flex items-center text-gray-300 text-xs md:text-sm mt-1 space-x-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 delay-75">
                        <span>{formatDateShort(event.date)}</span>
                        <span>•</span>
                        <span className="truncate max-w-[150px]">{event.location}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
}

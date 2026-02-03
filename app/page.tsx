"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import { useAppStore } from "@/store/useAppStore";
import HeroEvent from "@/components/home/HeroEvent";
import EventCarousel from "@/components/home/EventCarousel";
import { isEventActive, isEventFuture } from "@/lib/utils";

export default function HomePage() {
    const { events } = useAppStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    // Filter events
    const featuredEvents = events.filter((e) => e.featured);
    const activeEvents = events.filter((e) => isEventActive(e.date));
    const upcomingEvents = events.filter((e) => isEventFuture(e.date));

    // Categories
    const electronicEvents = events.filter((e) => e.category === "Electrónica");
    const rockEvents = events.filter((e) => e.category === "Rock");
    const theaterEvents = events.filter((e) => e.category === "Teatro");
    const otherEvents = events.filter((e) => !["Electrónica", "Rock", "Teatro"].includes(e.category || ""));

    // Select Hero Event (Random featured or first available)
    const heroEvent = featuredEvents.length > 0
        ? featuredEvents[Math.floor(Math.random() * featuredEvents.length)]
        : events[0];

    return (
        <div className="min-h-screen bg-[#141414] text-white overflow-x-hidden">
            <Navbar />

            <main className="relative pb-20">
                {/* Hero Section */}
                {heroEvent && <HeroEvent event={heroEvent} />}

                {/* Content Rows */}
                <div className="relative z-10 -mt-20 md:-mt-32 px-0 md:px-0 space-y-8 md:space-y-12 bg-gradient-to-b from-transparent via-[#141414] to-[#141414]">

                    <div className="pt-10 md:pt-20">
                        <EventCarousel title="Próximos Eventos" events={upcomingEvents} />
                    </div>

                    <EventCarousel title="Destacados de la Semana" events={featuredEvents} />

                    {activeEvents.length > 0 && (
                        <EventCarousel title="¡No te los pierdas! Esta semana" events={activeEvents} />
                    )}

                    {electronicEvents.length > 0 && (
                        <EventCarousel title="Fiestas & Electrónica" events={electronicEvents} />
                    )}

                    {rockEvents.length > 0 && (
                        <EventCarousel title="Rock & Pop Nacional" events={rockEvents} />
                    )}

                    {theaterEvents.length > 0 && (
                        <EventCarousel title="Teatro & Cultura" events={theaterEvents} />
                    )}

                    {otherEvents.length > 0 && (
                        <EventCarousel title="Descubrí más experiencias" events={otherEvents} />
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-black py-12 px-4 md:px-12 text-gray-400 text-sm">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-gradient-to-br from-primary-500 to-secondary-500 rounded" />
                        <span className="font-bold text-gray-100 text-lg">Yo Te Invito</span>
                    </div>
                    <div className="flex space-x-6">
                        <span className="cursor-pointer hover:underline">Términos y Condiciones</span>
                        <span className="cursor-pointer hover:underline">Privacidad</span>
                        <span className="cursor-pointer hover:underline">Ayuda</span>
                    </div>
                    <p>© 2026 Yo Te Invito. Todos los derechos reservados.</p>
                </div>
            </footer>
        </div>
    );
}

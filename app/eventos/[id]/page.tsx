"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Navbar from "@/components/layout/Navbar";
import { useAppStore } from "@/store/useAppStore";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { formatDate, formatCurrency } from "@/lib/utils";
import EventCarousel from "@/components/home/EventCarousel";

export default function EventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { getEventById, events } = useAppStore();
    const [mounted, setMounted] = useState(false);
    const [selectedTanda, setSelectedTanda] = useState<string | null>(null);
    const [ticketCount, setTicketCount] = useState(1);
    const [isPurschasing, setIsPurchasing] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const eventId = params.id as string;
    const event = getEventById(eventId);

    const relatedEvents = events.filter(
        (e) => e.category === event?.category && e.id !== eventId
    ).slice(0, 5);

    if (!mounted) return null;

    if (!event) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#141414] text-white">
                <h1 className="text-2xl font-bold mb-4">Evento no encontrado</h1>
                <Button variant="primary" onClick={() => router.push("/")}>
                    Volver al Inicio
                </Button>
            </div>
        );
    }

    const handlePurchase = () => {
        if (!selectedTanda) return;
        setIsPurchasing(true);
        setTimeout(() => {
            alert("¡Compra simulada exitosa! En una versión real, aquí se procesaría el pago.");
            setIsPurchasing(false);
            setTicketCount(1);
            setSelectedTanda(null);
        }, 1500);
    };

    const totalPrice = selectedTanda
        ? (event.tandas.find(t => t.id === selectedTanda)?.price || 0) * ticketCount
        : 0;

    return (
        <div className="min-h-screen bg-[#141414] text-white overflow-x-hidden">
            <Navbar />

            <main className="pb-20">
                {/* Banner Section */}
                <div className="relative w-full h-[60vh] md:h-[70vh]">
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${event.image || '/placeholder-event.jpg'})` }}
                    >
                        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/50 to-transparent" />
                    </div>

                    <div className="absolute inset-0 flex items-end">
                        <div className="container mx-auto px-4 md:px-12 pb-12">
                            <div className="max-w-4xl space-y-4 animate-slide-up">
                                <div className="flex items-center space-x-3">
                                    <Badge className="bg-primary-600 text-white border-none text-sm px-3 py-1">
                                        {event.category}
                                    </Badge>
                                    {event.featured && (
                                        <span className="text-xs font-bold text-yellow-400 uppercase tracking-widest">
                                            ★ Destacado
                                        </span>
                                    )}
                                </div>
                                <h1 className="text-4xl md:text-6xl font-black leading-tight drop-shadow-2xl">
                                    {event.name}
                                </h1>
                                <div className="flex items-center text-gray-300 text-lg md:text-xl space-x-2">
                                    <span>{formatDate(event.date)}</span>
                                    <span>•</span>
                                    <span>{event.location}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="container mx-auto px-4 md:px-12 grid grid-cols-1 lg:grid-cols-3 gap-12 -mt-8 relative z-10">
                    {/* Left Column: Description */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-[#1f1f1f] rounded-xl p-8 shadow-2xl border border-gray-800">
                            <h2 className="text-2xl font-bold mb-4">Acerca del evento</h2>
                            <p className="text-gray-300 text-lg leading-relaxed">
                                {event.description || "Este evento no tiene descripción disponible por el momento."}
                            </p>
                        </div>

                        {/* Related Events */}
                        {relatedEvents.length > 0 && (
                            <div className="pt-8">
                                <EventCarousel title="También te podría interesar" events={relatedEvents} />
                            </div>
                        )}
                    </div>

                    {/* Right Column: Tickets */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 bg-[#1f1f1f] rounded-xl p-6 shadow-2xl border border-gray-800 space-y-6">
                            <h2 className="text-xl font-bold border-b border-gray-700 pb-4">Conseguí tus entradas</h2>

                            <div className="space-y-3">
                                {event.tandas.map((tanda) => {
                                    const available = tanda.quota - tanda.sold;
                                    const isSoldOut = available <= 0;

                                    return (
                                        <div
                                            key={tanda.id}
                                            onClick={() => !isSoldOut && setSelectedTanda(tanda.id)}
                                            className={`
                        relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200
                        ${isSoldOut ? 'border-gray-700 bg-gray-800/50 opacity-50 cursor-not-allowed' :
                                                    selectedTanda === tanda.id ? 'border-primary-500 bg-primary-900/20' : 'border-gray-700 hover:border-gray-500 bg-gray-800'}
                      `}
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold text-lg">{tanda.name}</span>
                                                <span className="text-xl font-bold text-primary-400">
                                                    {formatCurrency(tanda.price)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between text-sm text-gray-400">
                                                <span>{isSoldOut ? "Agotado" : "Disponible"}</span>
                                                {!isSoldOut && available < 20 && (
                                                    <span className="text-orange-400">¡Últimos {available} cupos!</span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {selectedTanda && (
                                <div className="bg-[#141414] p-4 rounded-lg space-y-4 animate-fade-in">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-300">Cantidad</span>
                                        <div className="flex items-center space-x-3 bg-gray-800 rounded-lg p-1">
                                            <button
                                                onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                                                className="w-8 h-8 flex items-center justify-center hover:bg-gray-700 rounded text-xl"
                                            >
                                                -
                                            </button>
                                            <span className="font-bold w-4 text-center">{ticketCount}</span>
                                            <button
                                                onClick={() => setTicketCount(Math.min(10, ticketCount + 1))}
                                                className="w-8 h-8 flex items-center justify-center hover:bg-gray-700 rounded text-xl"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center border-t border-gray-700 pt-4">
                                        <span className="font-bold text-lg">Total</span>
                                        <span className="font-bold text-2xl text-primary-400">
                                            {formatCurrency(totalPrice)}
                                        </span>
                                    </div>

                                    <Button
                                        variant="primary"
                                        size="lg"
                                        className="w-full font-bold py-4 text-lg shadow-lg shadow-primary-900/20"
                                        onClick={handlePurchase}
                                        disabled={isPurschasing}
                                    >
                                        {isPurschasing ? "Procesando..." : "Comprar Ahora"}
                                    </Button>
                                    <p className="text-xs text-center text-gray-500">
                                        Compra segura simulada • No se realizará ningún cargo real
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

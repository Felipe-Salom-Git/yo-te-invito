"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatDate, formatCurrency, getStatusColor, getStatusLabel, isEventPast, isEventActive, isEventFuture } from "@/lib/utils";

const ProductoraEventCard = ({ event }: { event: any }) => {
    const { getTicketsByEvent } = useAppStore();
    const eventTickets = getTicketsByEvent(event.id);
    const totalSold = event.tandas.reduce((sum: number, tanda: any) => sum + tanda.sold, 0);
    const totalRevenue = event.tandas.reduce((sum: number, tanda: any) => sum + tanda.sold * tanda.price, 0);

    return (
        <Card hover>
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <CardTitle className="text-lg">{event.name}</CardTitle>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {formatDate(event.date)}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-0.5">
                            {event.location}
                        </p>
                    </div>
                    <Badge className={getStatusColor(event.status)}>
                        {getStatusLabel(event.status)}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Vendidas</p>
                        <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{totalSold}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Ingresos</p>
                        <p className="text-xl font-bold text-success-600 dark:text-success-400">
                            {formatCurrency(totalRevenue)}
                        </p>
                    </div>
                </div>
                <Link href={`/productora/eventos/${event.id}`}>
                    <Button variant="primary" size="sm" className="w-full">
                        Ver Detalle
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
};

export default function ProductoraDashboardPage() {
    const { currentUser, getEventsByProductora } = useAppStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted || !currentUser) return null;

    const myEvents = getEventsByProductora(currentUser.id);

    // Group events
    const pastEvents = myEvents.filter((e) => isEventPast(e.date));
    const activeEvents = myEvents.filter((e) => isEventActive(e.date));
    const futureEvents = myEvents.filter((e) => isEventFuture(e.date));

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                        Dashboard Productora
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Gestiona tus eventos y ventas
                    </p>
                </div>
                <Link href="/productora/eventos/nuevo">
                    <Button variant="primary">
                        + Crear Evento
                    </Button>
                </Link>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Eventos Activos
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                            {activeEvents.length}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Próximos Eventos
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                            {futureEvents.length}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Eventos Pasados
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-gray-600 dark:text-gray-400">
                            {pastEvents.length}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Active Events */}
            {activeEvents.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                        Eventos Activos
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {activeEvents.map((event) => (
                            <ProductoraEventCard key={event.id} event={event} />
                        ))}
                    </div>
                </div>
            )}

            {/* Future Events */}
            {futureEvents.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                        Próximos Eventos
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {futureEvents.map((event) => (
                            <ProductoraEventCard key={event.id} event={event} />
                        ))}
                    </div>
                </div>
            )}

            {/* Past Events */}
            {pastEvents.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                        Eventos Pasados
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {pastEvents.map((event) => (
                            <ProductoraEventCard key={event.id} event={event} />
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {myEvents.length === 0 && (
                <Card>
                    <CardContent className="text-center py-12">
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                            No tienes eventos creados aún
                        </p>
                        <Link href="/productora/eventos/nuevo">
                            <Button variant="primary">
                                Crear tu Primer Evento
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

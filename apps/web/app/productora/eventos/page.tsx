'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { eventsApi } from '@/lib/admin-api';
import { toast } from '@/lib/toast';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/table';
import type { Event } from '@repo/shared/types';

export default function ProductoraEventsPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        setLoading(true);
        try {
            const data = await eventsApi.getEvents();
            setEvents(data);
        } catch (error) {
            toast.error('Error al cargar eventos');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const styles: Record<string, string> = {
            pendiente: 'bg-yellow-100 text-yellow-800',
            publicado: 'bg-green-100 text-green-800',
            pausado: 'bg-orange-100 text-orange-800',
            cancelado: 'bg-red-100 text-red-800',
        };
        return (
            <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || 'bg-gray-100 text-gray-800'}`}
            >
                {status}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Cargando eventos...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Mis Eventos</h1>
                        <p className="text-gray-600">Gestiona tus eventos publicados</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={loadEvents}
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                        >
                            🔄 Recargar
                        </button>
                        <Link
                            href="/productora/eventos/crear"
                            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                        >
                            ➕ Crear Evento
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-yellow-50 p-4 rounded-lg">
                        <p className="text-sm text-yellow-800">Pendientes</p>
                        <p className="text-2xl font-bold text-yellow-900">
                            {events.filter((e) => e.status === 'pendiente').length}
                        </p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                        <p className="text-sm text-green-800">Publicados</p>
                        <p className="text-2xl font-bold text-green-900">
                            {events.filter((e) => e.status === 'publicado').length}
                        </p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                        <p className="text-sm text-orange-800">Pausados</p>
                        <p className="text-2xl font-bold text-orange-900">
                            {events.filter((e) => e.status === 'pausado').length}
                        </p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg">
                        <p className="text-sm text-red-800">Cancelados</p>
                        <p className="text-2xl font-bold text-red-900">
                            {events.filter((e) => e.status === 'cancelado').length}
                        </p>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                {events.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-6xl mb-4">🎉</p>
                        <p className="text-gray-500 mb-4">Aún no tienes eventos</p>
                        <Link
                            href="/productora/eventos/crear"
                            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition inline-block"
                        >
                            Crear tu primer evento
                        </Link>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableHead>Evento</TableHead>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Ubicación</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Capacidad</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableHeader>
                        <TableBody>
                            {events.map((event) => (
                                <TableRow key={event.id}>
                                    <TableCell>
                                        <div>
                                            <p className="font-medium text-gray-900">{event.name}</p>
                                            {event.category && (
                                                <p className="text-xs text-gray-500">{event.category}</p>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {(() => {
                                            if (!event.date) return 'Sin fecha';
                                            const eventDate = new Date(event.date);
                                            if (isNaN(eventDate.getTime())) return 'Fecha inválida';
                                            return format(eventDate, "d 'de' MMM, yyyy", { locale: es });
                                        })()}
                                    </TableCell>
                                    <TableCell>{event.location}</TableCell>
                                    <TableCell>{getStatusBadge(event.status)}</TableCell>
                                    <TableCell>{event.capacity.toLocaleString()}</TableCell>
                                    <TableCell className="text-right">
                                        <Link
                                            href={`/productora/eventos/${event.id}`}
                                            className="px-3 py-1 text-xs font-medium text-purple-600 bg-purple-50 rounded hover:bg-purple-100 transition"
                                        >
                                            Ver Detalles
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </div>
        </div>
    );
}

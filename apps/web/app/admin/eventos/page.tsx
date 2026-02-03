'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { eventsApi } from '@/lib/admin-api';
import { toast } from '@/lib/toast';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/table';
import type { Event } from '@repo/shared/types';

export default function AdminEventsPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        loadEvents();
    }, [filter]);

    const loadEvents = async () => {
        setLoading(true);
        try {
            const data = await eventsApi.getEvents(
                filter !== 'all' ? { status: filter } : undefined
            );
            setEvents(data);
        } catch (error) {
            toast.error('Error al cargar eventos');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (eventId: string) => {
        setActionLoading(eventId);
        try {
            const result = await eventsApi.approveEvent(eventId);
            if (result.success) {
                toast.success('Evento aprobado');
                loadEvents();
            } else {
                toast.error(result.error || 'Error al aprobar evento');
            }
        } catch (error) {
            toast.error('Error al aprobar evento');
        } finally {
            setActionLoading(null);
        }
    };

    const handlePause = async (eventId: string) => {
        setActionLoading(eventId);
        try {
            const result = await eventsApi.pauseEvent(eventId);
            if (result.success) {
                toast.success('Evento pausado');
                loadEvents();
            } else {
                toast.error(result.error || 'Error al pausar evento');
            }
        } catch (error) {
            toast.error('Error al pausar evento');
        } finally {
            setActionLoading(null);
        }
    };

    const handleCancel = async (eventId: string) => {
        const reason = prompt('Motivo de cancelación (opcional):');
        if (reason === null) return; // User cancelled

        setActionLoading(eventId);
        try {
            const result = await eventsApi.cancelEvent(eventId, reason);
            if (result.success) {
                toast.success('Evento cancelado');
                loadEvents();
            } else {
                toast.error(result.error || 'Error al cancelar evento');
            }
        } catch (error) {
            toast.error('Error al cancelar evento');
        } finally {
            setActionLoading(null);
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
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
                {status}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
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
                        <h1 className="text-2xl font-bold text-gray-900">Gestión de Eventos</h1>
                        <p className="text-gray-600">Administra todos los eventos de la plataforma</p>
                    </div>
                    <button
                        onClick={loadEvents}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        🔄 Recargar
                    </button>
                </div>

                {/* Filters */}
                <div className="flex gap-2">
                    {['all', 'pendiente', 'publicado', 'pausado', 'cancelado'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                                filter === status
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            {status === 'all' ? 'Todos' : status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                {events.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500">No hay eventos con este filtro</p>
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
                                        <div className="flex items-center justify-end gap-2">
                                            {event.status === 'pendiente' && (
                                                <button
                                                    onClick={() => handleApprove(event.id)}
                                                    disabled={actionLoading === event.id}
                                                    className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded hover:bg-green-700 transition disabled:opacity-50"
                                                >
                                                    {actionLoading === event.id ? '...' : '✓ Aprobar'}
                                                </button>
                                            )}

                                            {event.status === 'publicado' && (
                                                <button
                                                    onClick={() => handlePause(event.id)}
                                                    disabled={actionLoading === event.id}
                                                    className="px-3 py-1 text-xs font-medium text-white bg-orange-600 rounded hover:bg-orange-700 transition disabled:opacity-50"
                                                >
                                                    {actionLoading === event.id ? '...' : '⏸ Pausar'}
                                                </button>
                                            )}

                                            {(event.status === 'publicado' ||
                                                event.status === 'pendiente') && (
                                                <button
                                                    onClick={() => handleCancel(event.id)}
                                                    disabled={actionLoading === event.id}
                                                    className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded hover:bg-red-700 transition disabled:opacity-50"
                                                >
                                                    {actionLoading === event.id ? '...' : '✕ Cancelar'}
                                                </button>
                                            )}

                                            <Link
                                                href={`/admin/eventos/${event.id}`}
                                                className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition"
                                            >
                                                Ver Detalles
                                            </Link>
                                        </div>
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

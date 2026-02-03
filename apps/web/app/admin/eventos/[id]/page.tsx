'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { getEventById } from '@/lib/events';
import { ticketsApi } from '@/lib/admin-api';
import { toast } from '@/lib/toast';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/table';
import type { Event } from '@repo/shared/types';

export default function AdminEventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [event, setEvent] = useState<Event | null>(null);
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const eventId = params?.id as string;

    useEffect(() => {
        loadEventAndTickets();
    }, [eventId]);

    const loadEventAndTickets = async () => {
        setLoading(true);
        try {
            const eventData = await getEventById(eventId);
            setEvent(eventData);

            if (eventData) {
                const ticketsData = await ticketsApi.getTickets({ eventId });
                setTickets(ticketsData);
            }
        } catch (error) {
            toast.error('Error al cargar datos');
        } finally {
            setLoading(false);
        }
    };

    const handleRevokeTicket = async (ticketId: string) => {
        const reason = prompt('Motivo de revocación (opcional):');
        if (reason === null) return;

        setActionLoading(ticketId);
        try {
            const result = await ticketsApi.revokeTicket(ticketId, reason);
            if (result.success) {
                toast.success('Ticket revocado');
                loadEventAndTickets();
            } else {
                toast.error(result.error || 'Error al revocar ticket');
            }
        } catch (error) {
            toast.error('Error al revocar ticket');
        } finally {
            setActionLoading(null);
        }
    };

    const getTicketStatusBadge = (status: string) => {
        const styles: Record<string, string> = {
            EMITIDO: 'bg-gray-100 text-gray-800',
            ACTIVO: 'bg-green-100 text-green-800',
            EN_VALIDACION: 'bg-yellow-100 text-yellow-800',
            VALIDADO: 'bg-blue-100 text-blue-800',
            BLOQUEADO: 'bg-orange-100 text-orange-800',
            ANULADO: 'bg-red-100 text-red-800',
            REVOCADO: 'bg-red-100 text-red-800',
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
                    <p className="mt-4 text-gray-600">Cargando detalles...</p>
                </div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 mb-4">Evento no encontrado</p>
                <button
                    onClick={() => router.back()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    ← Volver
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <button
                    onClick={() => router.back()}
                    className="mb-4 text-blue-600 hover:text-blue-700 transition"
                >
                    ← Volver a Eventos
                </button>

                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">{event.name}</h1>
                        <p className="text-gray-600">{event.description}</p>
                    </div>
                    {event.imageUrl && (
                        <img
                            src={event.imageUrl}
                            alt={event.name}
                            className="w-32 h-32 object-cover rounded-lg"
                        />
                    )}
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <p className="text-sm text-gray-500">Fecha</p>
                        <p className="font-medium">
                            {(() => {
                                if (!event.date) return 'Sin fecha';
                                const eventDate = new Date(event.date);
                                if (isNaN(eventDate.getTime())) return 'Fecha inválida';
                                return format(eventDate, "d 'de' MMMM, yyyy", { locale: es });
                            })()}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Ubicación</p>
                        <p className="font-medium">{event.location}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Capacidad</p>
                        <p className="font-medium">{event.capacity.toLocaleString()}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Categoría</p>
                        <p className="font-medium">{event.category || 'N/A'}</p>
                    </div>
                </div>
            </div>

            {/* Tickets */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900">
                        Tickets ({tickets.length})
                    </h2>
                    <button
                        onClick={loadEventAndTickets}
                        className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        🔄 Recargar
                    </button>
                </div>

                {tickets.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500">No hay tickets para este evento</p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableHead>Código</TableHead>
                            <TableHead>Comprador</TableHead>
                            <TableHead>DNI</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Precio</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableHeader>
                        <TableBody>
                            {tickets.map((ticket) => (
                                <TableRow key={ticket.id}>
                                    <TableCell>
                                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                                            {ticket.code || ticket.id.slice(0, 8)}
                                        </code>
                                    </TableCell>
                                    <TableCell>
                                        {ticket.buyerFirstName} {ticket.buyerLastName}
                                    </TableCell>
                                    <TableCell>{ticket.buyerDni || 'N/A'}</TableCell>
                                    <TableCell>{getTicketStatusBadge(ticket.status)}</TableCell>
                                    <TableCell>${ticket.price?.toLocaleString() || 'N/A'}</TableCell>
                                    <TableCell className="text-right">
                                        {ticket.status !== 'REVOCADO' &&
                                            ticket.status !== 'ANULADO' && (
                                                <button
                                                    onClick={() => handleRevokeTicket(ticket.id)}
                                                    disabled={actionLoading === ticket.id}
                                                    className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded hover:bg-red-700 transition disabled:opacity-50"
                                                >
                                                    {actionLoading === ticket.id
                                                        ? '...'
                                                        : '✕ Revocar'}
                                                </button>
                                            )}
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

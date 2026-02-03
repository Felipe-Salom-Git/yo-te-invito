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

export default function ProductoraEventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [event, setEvent] = useState<Event | null>(null);
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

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

    const handleGenerateCourtesy = () => {
        // TODO: Implement API endpoint for generating courtesy tickets
        toast.warning('Funcionalidad de cortesías en desarrollo');
        toast.info('TODO: Implementar endpoint POST /tickets/courtesy en el API');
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
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                >
                    ← Volver
                </button>
            </div>
        );
    }

    const ticketsSold = tickets.filter(
        (t) => t.status !== 'ANULADO' && t.status !== 'REVOCADO'
    ).length;
    const ticketsRevenue = tickets
        .filter((t) => t.status !== 'ANULADO' && t.status !== 'REVOCADO')
        .reduce((sum, t) => sum + (t.price || 0), 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <button
                    onClick={() => router.back()}
                    className="mb-4 text-purple-600 hover:text-purple-700 transition"
                >
                    ← Volver a Mis Eventos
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
                        <p className="text-sm text-gray-500">Estado</p>
                        <span
                            className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${
                                event.status === 'publicado'
                                    ? 'bg-green-100 text-green-800'
                                    : event.status === 'pendiente'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}
                        >
                            {event.status}
                        </span>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <p className="text-sm text-gray-500 mb-1">Tickets Vendidos</p>
                    <p className="text-3xl font-bold text-gray-900">{ticketsSold}</p>
                    <p className="text-sm text-gray-500 mt-2">
                        de {event.capacity.toLocaleString()} disponibles
                    </p>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <p className="text-sm text-gray-500 mb-1">Ingresos</p>
                    <p className="text-3xl font-bold text-gray-900">
                        ${ticketsRevenue.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">ARS</p>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <p className="text-sm text-gray-500 mb-1">Ocupación</p>
                    <p className="text-3xl font-bold text-gray-900">
                        {Math.round((ticketsSold / event.capacity) * 100)}%
                    </p>
                    <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-purple-600 h-2 rounded-full transition-all"
                            style={{ width: `${(ticketsSold / event.capacity) * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Courtesy Tickets Section */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow-sm p-6 border-2 border-dashed border-purple-300">
                <div className="flex items-start justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                            🎁 Generar Cortesías
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Genera tickets de cortesía para invitados especiales o prensa
                        </p>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                            <p className="text-sm text-yellow-800 font-medium">
                                ⚠️ TODO: Funcionalidad en desarrollo
                            </p>
                            <p className="text-xs text-yellow-700 mt-1">
                                Se requiere endpoint POST /tickets/courtesy en el API
                            </p>
                        </div>
                    </div>
                </div>
                <button
                    onClick={handleGenerateCourtesy}
                    className="px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition"
                >
                    ➕ Generar Cortesía
                </button>
            </div>

            {/* Tickets Table */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900">
                        Tickets Vendidos ({tickets.length})
                    </h2>
                    <button
                        onClick={loadEventAndTickets}
                        className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                    >
                        🔄 Recargar
                    </button>
                </div>

                {tickets.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500">Aún no se han vendido tickets</p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableHead>Código</TableHead>
                            <TableHead>Comprador</TableHead>
                            <TableHead>DNI</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Precio</TableHead>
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
                                    <TableCell className="text-xs">
                                        {ticket.buyerEmail || 'N/A'}
                                    </TableCell>
                                    <TableCell>{getTicketStatusBadge(ticket.status)}</TableCell>
                                    <TableCell>${ticket.price?.toLocaleString() || 'N/A'}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </div>

            {/* TODO Note */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900 font-medium">💡 Próximas funciones:</p>
                <ul className="text-sm text-blue-800 mt-2 space-y-1 ml-4">
                    <li>• Gestión de tandas (horarios de entrada)</li>
                    <li>• Exportar lista de asistentes</li>
                    <li>• Estadísticas avanzadas por tanda</li>
                    <li>• Dashboard de ventas en tiempo real</li>
                </ul>
            </div>
        </div>
    );
}

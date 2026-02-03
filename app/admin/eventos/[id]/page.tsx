"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { formatDate, formatCurrency, getStatusColor, getStatusLabel } from "@/lib/utils";

export default function AdminEventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const eventId = params.id as string;
    const { getEventById, getTicketsByEvent, revokeTicket } = useAppStore();
    const [selectedTicket, setSelectedTicket] = useState<string | null>(null);

    const event = getEventById(eventId);
    const eventTickets = getTicketsByEvent(eventId);

    if (!event) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400">Evento no encontrado</p>
                <Button onClick={() => router.push("/admin/eventos")} className="mt-4">
                    Volver a Eventos
                </Button>
            </div>
        );
    }

    const handleRevokeTicket = () => {
        if (selectedTicket) {
            revokeTicket(selectedTicket);
            setSelectedTicket(null);
        }
    };

    const totalSold = event.tandas.reduce((sum, tanda) => sum + tanda.sold, 0);
    const totalRevenue = event.tandas.reduce((sum, tanda) => sum + tanda.sold * tanda.price, 0);

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <Button variant="ghost" onClick={() => router.push("/admin/eventos")}>
                        ← Volver
                    </Button>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                        {event.name}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Detalle del evento
                    </p>
                </div>
                <Badge className={getStatusColor(event.status)} style={{ fontSize: "1rem", padding: "0.5rem 1rem" }}>
                    {getStatusLabel(event.status)}
                </Badge>
            </div>

            {/* Event Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Información del Evento</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Fecha</p>
                            <p className="font-medium text-gray-900 dark:text-gray-100">{formatDate(event.date)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Ubicación</p>
                            <p className="font-medium text-gray-900 dark:text-gray-100">{event.location}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Capacidad Total</p>
                            <p className="font-medium text-gray-900 dark:text-gray-100">{event.capacity} personas</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Métricas de Ventas</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Entradas Vendidas</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalSold}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Ingresos Totales</p>
                            <p className="text-2xl font-bold text-success-600 dark:text-success-400">
                                {formatCurrency(totalRevenue)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Ocupación</p>
                            <p className="font-medium text-gray-900 dark:text-gray-100">
                                {Math.round((totalSold / event.capacity) * 100)}%
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Tandas */}
            <Card>
                <CardHeader>
                    <CardTitle>Tandas de Venta</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre</TableHead>
                                <TableHead>Precio</TableHead>
                                <TableHead>Cupo</TableHead>
                                <TableHead>Vendidas</TableHead>
                                <TableHead>Disponibles</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {event.tandas.map((tanda) => (
                                <TableRow key={tanda.id}>
                                    <TableCell className="font-medium">{tanda.name}</TableCell>
                                    <TableCell>{formatCurrency(tanda.price)}</TableCell>
                                    <TableCell>{tanda.quota}</TableCell>
                                    <TableCell>{tanda.sold}</TableCell>
                                    <TableCell>{tanda.quota - tanda.sold}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Tickets */}
            <Card>
                <CardHeader>
                    <CardTitle>Entradas ({eventTickets.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Comprador</TableHead>
                                <TableHead>DNI</TableHead>
                                <TableHead>Tipo</TableHead>
                                <TableHead>Origen</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead>Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {eventTickets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-gray-500 dark:text-gray-400">
                                        No hay entradas vendidas
                                    </TableCell>
                                </TableRow>
                            ) : (
                                eventTickets.map((ticket) => (
                                    <TableRow key={ticket.id}>
                                        <TableCell className="font-medium">{ticket.buyerName}</TableCell>
                                        <TableCell>{ticket.dni}</TableCell>
                                        <TableCell>{ticket.type}</TableCell>
                                        <TableCell className="capitalize">{ticket.origin.replace("_", " ")}</TableCell>
                                        <TableCell>
                                            <Badge className={getStatusColor(ticket.status)}>
                                                {getStatusLabel(ticket.status)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {ticket.status === "activa" && (
                                                <Button
                                                    size="sm"
                                                    variant="danger"
                                                    onClick={() => setSelectedTicket(ticket.id)}
                                                >
                                                    Revocar
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Revoke Modal */}
            <Modal
                isOpen={selectedTicket !== null}
                onClose={() => setSelectedTicket(null)}
                title="Revocar Entrada"
            >
                <div className="space-y-4">
                    <p className="text-gray-700 dark:text-gray-300">
                        ¿Estás seguro de que deseas revocar esta entrada? Esta acción no se puede deshacer.
                    </p>
                    <div className="flex justify-end space-x-3">
                        <Button variant="secondary" onClick={() => setSelectedTicket(null)}>
                            Cancelar
                        </Button>
                        <Button variant="danger" onClick={handleRevokeTicket}>
                            Revocar Entrada
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

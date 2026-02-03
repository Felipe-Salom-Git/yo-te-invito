"use client";

import { useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { EventStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import { formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";

export default function AdminEventosPage() {
    const { events, tickets, updateEventStatus } = useAppStore();
    const [statusFilter, setStatusFilter] = useState<EventStatus | "all">("all");

    const filteredEvents =
        statusFilter === "all" ? events : events.filter((e) => e.status === statusFilter);

    const handleStatusChange = (eventId: string, newStatus: EventStatus) => {
        if (confirm(`¿Confirmar cambio de estado a "${getStatusLabel(newStatus)}"?`)) {
            updateEventStatus(eventId, newStatus);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                        Gestión de Eventos
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Administra todos los eventos de la plataforma
                    </p>
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="py-4">
                    <div className="flex items-center space-x-4">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Filtrar por estado:
                        </label>
                        <Select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as EventStatus | "all")}
                            className="w-48"
                        >
                            <option value="all">Todos</option>
                            <option value="pendiente">Pendiente</option>
                            <option value="aprobado">Aprobado</option>
                            <option value="pausado">Pausado</option>
                            <option value="cancelado">Cancelado</option>
                        </Select>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {filteredEvents.length} evento(s)
                        </span>
                    </div>
                </CardContent>
            </Card>

            {/* Events Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Eventos</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Evento</TableHead>
                                <TableHead>Fecha</TableHead>
                                <TableHead>Ubicación</TableHead>
                                <TableHead>Capacidad</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead>Entradas</TableHead>
                                <TableHead>Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredEvents.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center text-gray-500 dark:text-gray-400">
                                        No hay eventos para mostrar
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredEvents.map((event) => {
                                    const eventTickets = tickets.filter((t) => t.eventId === event.id);
                                    return (
                                        <TableRow key={event.id}>
                                            <TableCell>
                                                <Link
                                                    href={`/admin/eventos/${event.id}`}
                                                    className="font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                                                >
                                                    {event.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{formatDate(event.date)}</TableCell>
                                            <TableCell className="text-gray-600 dark:text-gray-400">
                                                {event.location}
                                            </TableCell>
                                            <TableCell>{event.capacity}</TableCell>
                                            <TableCell>
                                                <Badge className={getStatusColor(event.status)}>
                                                    {getStatusLabel(event.status)}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{eventTickets.length}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    {event.status === "pendiente" && (
                                                        <Button
                                                            size="sm"
                                                            variant="success"
                                                            onClick={() => handleStatusChange(event.id, "aprobado")}
                                                        >
                                                            Aprobar
                                                        </Button>
                                                    )}
                                                    {event.status === "aprobado" && (
                                                        <Button
                                                            size="sm"
                                                            variant="secondary"
                                                            onClick={() => handleStatusChange(event.id, "pausado")}
                                                        >
                                                            Pausar
                                                        </Button>
                                                    )}
                                                    {event.status === "pausado" && (
                                                        <Button
                                                            size="sm"
                                                            variant="success"
                                                            onClick={() => handleStatusChange(event.id, "aprobado")}
                                                        >
                                                            Reanudar
                                                        </Button>
                                                    )}
                                                    {event.status !== "cancelado" && (
                                                        <Button
                                                            size="sm"
                                                            variant="danger"
                                                            onClick={() => handleStatusChange(event.id, "cancelado")}
                                                        >
                                                            Cancelar
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

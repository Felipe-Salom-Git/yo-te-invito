"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import { formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";

export default function AdminDashboardPage() {
    const { currentUser, events, tickets } = useAppStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted || !currentUser) return null;

    // Calculate metrics
    const totalEvents = events.length;
    const totalTicketsSold = tickets.filter((t) => t.status !== "revocada").length;
    const validatedEntries = tickets.filter((t) => t.status === "usada").length;
    const pendingEvents = events.filter((e) => e.status === "pendiente").length;

    // Recent events
    const recentEvents = [...events]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    Dashboard Administrativo
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Vista general de la plataforma
                </p>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card hover>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Total Eventos
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{totalEvents}</p>
                        {pendingEvents > 0 && (
                            <p className="text-sm text-warning-600 dark:text-warning-400 mt-1">
                                {pendingEvents} pendientes de aprobación
                            </p>
                        )}
                    </CardContent>
                </Card>

                <Card hover>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Entradas Vendidas
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                            {totalTicketsSold}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Todas las productoras
                        </p>
                    </CardContent>
                </Card>

                <Card hover>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Accesos Validados
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                            {validatedEntries}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Entradas utilizadas
                        </p>
                    </CardContent>
                </Card>

                <Card hover>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Tasa de Uso
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                            {totalTicketsSold > 0
                                ? Math.round((validatedEntries / totalTicketsSold) * 100)
                                : 0}
                            %
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Entradas escaneadas
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Events Table */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Eventos Recientes</CardTitle>
                        <Link
                            href="/admin/eventos"
                            className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
                        >
                            Ver todos →
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Evento</TableHead>
                                <TableHead>Fecha</TableHead>
                                <TableHead>Ubicación</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead>Entradas</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentEvents.map((event) => {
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
                                        <TableCell>
                                            <Badge className={getStatusColor(event.status)}>
                                                {getStatusLabel(event.status)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{eventTickets.length}</TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

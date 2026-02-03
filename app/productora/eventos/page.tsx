"use client";

import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";

export default function ProductoraEventosPage() {
    const { currentUser, getEventsByProductora, getTicketsByEvent } = useAppStore();

    if (!currentUser) return null;

    const myEvents = getEventsByProductora(currentUser.id);

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                        Mis Eventos
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Gestiona todos tus eventos
                    </p>
                </div>
                <Link href="/productora/eventos/nuevo">
                    <Button variant="primary">
                        + Crear Evento
                    </Button>
                </Link>
            </div>

            {/* Events Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Todos los Eventos ({myEvents.length})</CardTitle>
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
                                <TableHead>Vendidas</TableHead>
                                <TableHead>Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {myEvents.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center text-gray-500 dark:text-gray-400 py-8">
                                        <p className="mb-4">No tienes eventos creados</p>
                                        <Link href="/productora/eventos/nuevo">
                                            <Button variant="primary">
                                                Crear tu Primer Evento
                                            </Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                myEvents.map((event) => {
                                    const totalSold = event.tandas.reduce((sum, tanda) => sum + tanda.sold, 0);
                                    return (
                                        <TableRow key={event.id}>
                                            <TableCell>
                                                <Link
                                                    href={`/productora/eventos/${event.id}`}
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
                                            <TableCell>
                                                {totalSold} / {event.capacity}
                                            </TableCell>
                                            <TableCell>
                                                <Link href={`/productora/eventos/${event.id}`}>
                                                    <Button size="sm" variant="ghost">
                                                        Ver Detalle
                                                    </Button>
                                                </Link>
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

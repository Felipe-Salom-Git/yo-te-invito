"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import { formatDate, formatCurrency, getStatusColor, getStatusLabel } from "@/lib/utils";

export default function ProductoraEventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const eventId = params.id as string;
    const { getEventById, getTicketsByEvent, addTicket, revokeTicket } = useAppStore();
    const [showCortesiaModal, setShowCortesiaModal] = useState(false);
    const [cortesiaForm, setCortesiaForm] = useState({ buyerName: "", dni: "", type: "" });
    const [selectedTicket, setSelectedTicket] = useState<string | null>(null);

    const event = getEventById(eventId);
    const eventTickets = getTicketsByEvent(eventId);

    if (!event) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400">Evento no encontrado</p>
                <Button onClick={() => router.push("/productora/eventos")} className="mt-4">
                    Volver a Eventos
                </Button>
            </div>
        );
    }

    const totalSold = event.tandas.reduce((sum, tanda) => sum + tanda.sold, 0);
    const totalRevenue = event.tandas.reduce((sum, tanda) => sum + tanda.sold * tanda.price, 0);

    // Group tickets by origin
    const ticketsByOrigin = {
        general: eventTickets.filter((t) => t.origin === "general").length,
        rrpp_a: eventTickets.filter((t) => t.origin === "rrpp_a").length,
        rrpp_b: eventTickets.filter((t) => t.origin === "rrpp_b").length,
        cortesia: eventTickets.filter((t) => t.origin === "cortesia").length,
    };

    const handleGenerateCortesia = () => {
        if (!cortesiaForm.buyerName || !cortesiaForm.dni || !cortesiaForm.type) {
            alert("Por favor completa todos los campos");
            return;
        }

        addTicket({
            eventId: event.id,
            buyerName: cortesiaForm.buyerName,
            dni: cortesiaForm.dni,
            type: cortesiaForm.type,
            status: "activa",
            origin: "cortesia",
        });

        setCortesiaForm({ buyerName: "", dni: "", type: "" });
        setShowCortesiaModal(false);
    };

    const handleRevokeTicket = () => {
        if (selectedTicket) {
            revokeTicket(selectedTicket);
            setSelectedTicket(null);
        }
    };

    const cortesias = eventTickets.filter((t) => t.origin === "cortesia");

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <Button variant="ghost" onClick={() => router.push("/productora/eventos")}>
                        ← Volver
                    </Button>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                        {event.name}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Detalle del evento y ventas
                    </p>
                </div>
                <Badge className={getStatusColor(event.status)} style={{ fontSize: "1rem", padding: "0.5rem 1rem" }}>
                    {getStatusLabel(event.status)}
                </Badge>
            </div>

            {/* Event Info & Metrics */}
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
                        <CardTitle>Ventas en Tiempo Real</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Entradas Vendidas</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {totalSold} / {event.capacity}
                            </p>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                                <div
                                    className="bg-primary-600 h-2 rounded-full transition-all"
                                    style={{ width: `${(totalSold / event.capacity) * 100}%` }}
                                />
                            </div>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Ingresos Totales</p>
                            <p className="text-2xl font-bold text-success-600 dark:text-success-400">
                                {formatCurrency(totalRevenue)}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Sales by Origin */}
            <Card>
                <CardHeader>
                    <CardTitle>Ventas por Origen</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p className="text-sm text-gray-600 dark:text-gray-400">Link General</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {ticketsByOrigin.general}
                            </p>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p className="text-sm text-gray-600 dark:text-gray-400">RRPP A</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {ticketsByOrigin.rrpp_a}
                            </p>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p className="text-sm text-gray-600 dark:text-gray-400">RRPP B</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {ticketsByOrigin.rrpp_b}
                            </p>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p className="text-sm text-gray-600 dark:text-gray-400">Cortesías</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {ticketsByOrigin.cortesia}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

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
                                <TableHead>Progreso</TableHead>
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
                                    <TableCell>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                            <div
                                                className="bg-success-600 h-2 rounded-full transition-all"
                                                style={{ width: `${(tanda.sold / tanda.quota) * 100}%` }}
                                            />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Cortesías Management */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Gestión de Cortesías ({cortesias.length})</CardTitle>
                        <Button variant="primary" onClick={() => setShowCortesiaModal(true)}>
                            + Generar Cortesía
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre</TableHead>
                                <TableHead>DNI</TableHead>
                                <TableHead>Tipo</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead>Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {cortesias.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-gray-500 dark:text-gray-400">
                                        No hay cortesías generadas
                                    </TableCell>
                                </TableRow>
                            ) : (
                                cortesias.map((ticket) => (
                                    <TableRow key={ticket.id}>
                                        <TableCell className="font-medium">{ticket.buyerName}</TableCell>
                                        <TableCell>{ticket.dni}</TableCell>
                                        <TableCell>{ticket.type}</TableCell>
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

            {/* Generate Cortesia Modal */}
            <Modal
                isOpen={showCortesiaModal}
                onClose={() => setShowCortesiaModal(false)}
                title="Generar Cortesía"
            >
                <div className="space-y-4">
                    <Input
                        label="Nombre del Beneficiario"
                        placeholder="Ej: Juan Pérez"
                        value={cortesiaForm.buyerName}
                        onChange={(e) => setCortesiaForm({ ...cortesiaForm, buyerName: e.target.value })}
                    />
                    <Input
                        label="DNI"
                        placeholder="Ej: 35123456"
                        value={cortesiaForm.dni}
                        onChange={(e) => setCortesiaForm({ ...cortesiaForm, dni: e.target.value })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Tipo de Entrada
                        </label>
                        <select
                            className="w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-700"
                            value={cortesiaForm.type}
                            onChange={(e) => setCortesiaForm({ ...cortesiaForm, type: e.target.value })}
                        >
                            <option value="">Seleccionar...</option>
                            {event.tandas.map((tanda) => (
                                <option key={tanda.id} value={tanda.name}>
                                    {tanda.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                        <Button variant="secondary" onClick={() => setShowCortesiaModal(false)}>
                            Cancelar
                        </Button>
                        <Button variant="primary" onClick={handleGenerateCortesia}>
                            Generar Cortesía
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Revoke Modal */}
            <Modal
                isOpen={selectedTicket !== null}
                onClose={() => setSelectedTicket(null)}
                title="Revocar Cortesía"
            >
                <div className="space-y-4">
                    <p className="text-gray-700 dark:text-gray-300">
                        ¿Estás seguro de que deseas revocar esta cortesía? Esta acción no se puede deshacer.
                    </p>
                    <div className="flex justify-end space-x-3">
                        <Button variant="secondary" onClick={() => setSelectedTicket(null)}>
                            Cancelar
                        </Button>
                        <Button variant="danger" onClick={handleRevokeTicket}>
                            Revocar Cortesía
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { Tanda } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { generateId } from "@/lib/utils";

interface TandaForm {
    id: string;
    name: string;
    price: string;
    quota: string;
}

export default function NuevoEventoPage() {
    const router = useRouter();
    const { currentUser, addEvent } = useAppStore();
    const [formData, setFormData] = useState({
        name: "",
        date: "",
        location: "",
        capacity: "",
    });
    const [tandas, setTandas] = useState<TandaForm[]>([
        { id: generateId(), name: "", price: "", quota: "" },
    ]);

    if (!currentUser) return null;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.name || !formData.date || !formData.location || !formData.capacity) {
            alert("Por favor completa todos los campos del evento");
            return;
        }

        if (tandas.some((t) => !t.name || !t.price || !t.quota)) {
            alert("Por favor completa todas las tandas");
            return;
        }

        const totalQuota = tandas.reduce((sum, t) => sum + parseInt(t.quota), 0);
        if (totalQuota > parseInt(formData.capacity)) {
            alert("La suma de cupos de las tandas no puede exceder la capacidad total");
            return;
        }

        // Create event
        const newEvent = {
            name: formData.name,
            date: new Date(formData.date).toISOString(),
            location: formData.location,
            capacity: parseInt(formData.capacity),
            status: "pendiente" as const,
            productoraId: currentUser.id,
            tandas: tandas.map((t) => ({
                id: t.id,
                name: t.name,
                price: parseInt(t.price),
                quota: parseInt(t.quota),
                sold: 0,
            })),
        };

        addEvent(newEvent);
        alert("Evento creado exitosamente. Estado: Pendiente de aprobación");
        router.push("/productora/eventos");
    };

    const addTanda = () => {
        setTandas([...tandas, { id: generateId(), name: "", price: "", quota: "" }]);
    };

    const removeTanda = (id: string) => {
        if (tandas.length > 1) {
            setTandas(tandas.filter((t) => t.id !== id));
        }
    };

    const updateTanda = (id: string, field: keyof TandaForm, value: string) => {
        setTandas(tandas.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div>
                <Button variant="ghost" onClick={() => router.push("/productora/eventos")}>
                    ← Volver
                </Button>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                    Crear Nuevo Evento
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Completa la información del evento
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Event Info */}
                <Card>
                    <CardHeader>
                        <CardTitle>Información del Evento</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Input
                            label="Nombre del Evento"
                            placeholder="Ej: Fiesta Electrónica 2026"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <Input
                            label="Fecha y Hora"
                            type="datetime-local"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            required
                        />
                        <Input
                            label="Ubicación"
                            placeholder="Ej: Club Central, Buenos Aires"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            required
                        />
                        <Input
                            label="Capacidad Total"
                            type="number"
                            placeholder="Ej: 500"
                            value={formData.capacity}
                            onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                            required
                            min="1"
                        />
                    </CardContent>
                </Card>

                {/* Tandas */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Tandas de Venta</CardTitle>
                            <Button type="button" variant="secondary" size="sm" onClick={addTanda}>
                                + Agregar Tanda
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {tandas.map((tanda, index) => (
                            <div
                                key={tanda.id}
                                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg space-y-3"
                            >
                                <div className="flex items-center justify-between">
                                    <h4 className="font-medium text-gray-900 dark:text-gray-100">
                                        Tanda {index + 1}
                                    </h4>
                                    {tandas.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="danger"
                                            size="sm"
                                            onClick={() => removeTanda(tanda.id)}
                                        >
                                            Eliminar
                                        </Button>
                                    )}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <Input
                                        label="Nombre"
                                        placeholder="Ej: Early Bird"
                                        value={tanda.name}
                                        onChange={(e) => updateTanda(tanda.id, "name", e.target.value)}
                                        required
                                    />
                                    <Input
                                        label="Precio (ARS)"
                                        type="number"
                                        placeholder="Ej: 8000"
                                        value={tanda.price}
                                        onChange={(e) => updateTanda(tanda.id, "price", e.target.value)}
                                        required
                                        min="0"
                                    />
                                    <Input
                                        label="Cupo"
                                        type="number"
                                        placeholder="Ej: 100"
                                        value={tanda.quota}
                                        onChange={(e) => updateTanda(tanda.id, "quota", e.target.value)}
                                        required
                                        min="1"
                                    />
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Submit */}
                <div className="flex justify-end space-x-3">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => router.push("/productora/eventos")}
                    >
                        Cancelar
                    </Button>
                    <Button type="submit" variant="primary">
                        Crear Evento
                    </Button>
                </div>
            </form>
        </div>
    );
}

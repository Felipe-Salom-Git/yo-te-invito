'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useScannerStore } from '@/lib/scanner-store';
import { getPendingValidations, getTicketById } from '@/lib/offline-db';
import { syncPendingValidations, isOnline } from '@/lib/offline-sync';

export default function PendientesPage() {
    const router = useRouter();
    const { isAuthenticated, isLoading } = useScannerStore();
    const [pending, setPending] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, isLoading, router]);

    useEffect(() => {
        if (isAuthenticated) {
            loadPending();
        }
    }, [isAuthenticated]);

    const loadPending = async () => {
        setLoading(true);
        const validations = await getPendingValidations();

        // Enrich with ticket data
        const enriched = await Promise.all(
            validations.map(async (v) => {
                const ticket = await getTicketById(v.ticketId);
                return {
                    ...v,
                    ticket,
                };
            })
        );

        setPending(enriched);
        setLoading(false);
    };

    const handleSyncAll = async () => {
        if (!isOnline()) {
            alert('⚠️ Sin internet. No se puede sincronizar.');
            return;
        }

        setSyncing(true);
        try {
            const result = await syncPendingValidations();
            alert(
                `✓ Sync completo:\n- Sincronizados: ${result.synced}\n- Conflictos: ${result.conflicts}\n- Errores: ${result.errors}`
            );
            await loadPending();
        } catch (error) {
            alert('Error al sincronizar');
        } finally {
            setSyncing(false);
        }
    };

    if (isLoading || loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-white text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p>Cargando...</p>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-900 pb-20">
            {/* Header */}
            <header className="bg-gray-800 border-b border-gray-700 p-4">
                <div className="max-w-4xl mx-auto">
                    <button
                        onClick={() => router.back()}
                        className="text-blue-400 hover:text-blue-300 mb-2"
                    >
                        ← Volver
                    </button>
                    <h1 className="text-white text-2xl font-bold">Validaciones Pendientes</h1>
                    <p className="text-gray-400 text-sm">
                        Tickets validados offline esperando sincronización
                    </p>
                </div>
            </header>

            <div className="max-w-4xl mx-auto p-4 space-y-6">
                {/* Sync Button */}
                {pending.length > 0 && isOnline() && (
                    <button
                        onClick={handleSyncAll}
                        disabled={syncing}
                        className="w-full px-6 py-4 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                    >
                        {syncing
                            ? '🔄 Sincronizando...'
                            : `🔄 Sincronizar Todas (${pending.length})`}
                    </button>
                )}

                {/* Offline Warning */}
                {pending.length > 0 && !isOnline() && (
                    <div className="bg-orange-600 text-white p-4 rounded-lg">
                        <p className="font-bold">⚠️ Sin conexión</p>
                        <p className="text-sm mt-1">
                            Conectate a internet para sincronizar las validaciones pendientes
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {pending.length === 0 && (
                    <div className="bg-gray-800 rounded-xl p-12 text-center">
                        <p className="text-6xl mb-4">✓</p>
                        <p className="text-white text-xl font-bold mb-2">
                            No hay validaciones pendientes
                        </p>
                        <p className="text-gray-400">
                            Todas las validaciones están sincronizadas con el servidor
                        </p>
                    </div>
                )}

                {/* Pending List */}
                {pending.length > 0 && (
                    <div className="space-y-3">
                        {pending.map((validation) => (
                            <div
                                key={validation.id}
                                className="bg-gray-800 rounded-lg p-4 border-l-4 border-yellow-500"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        {validation.ticket ? (
                                            <>
                                                <p className="text-white font-bold">
                                                    {validation.ticket.buyerFirstName}{' '}
                                                    {validation.ticket.buyerLastName}
                                                </p>
                                                <p className="text-gray-400 text-sm">
                                                    DNI: {validation.ticket.buyerDni || 'N/A'}
                                                </p>
                                                <p className="text-gray-400 text-xs mt-1">
                                                    Código:{' '}
                                                    {validation.ticket.code ||
                                                        validation.ticketId.slice(0, 8)}
                                                </p>
                                            </>
                                        ) : (
                                            <p className="text-white font-bold">
                                                {validation.ticketId}
                                            </p>
                                        )}

                                        <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                                            <span>
                                                🕐{' '}
                                                {new Date(
                                                    validation.validatedAt
                                                ).toLocaleString()}
                                            </span>
                                            {validation.location && (
                                                <span>📍 {validation.location}</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="ml-4">
                                        <span className="px-3 py-1 bg-yellow-600 text-white text-xs font-bold rounded-full">
                                            PENDIENTE
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}

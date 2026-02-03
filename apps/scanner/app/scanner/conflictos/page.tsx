'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useScannerStore } from '@/lib/scanner-store';
import { getConflictedValidations, getTicketById } from '@/lib/offline-db';

export default function ConflictosPage() {
    const router = useRouter();
    const { isAuthenticated, isLoading } = useScannerStore();
    const [conflicts, setConflicts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, isLoading, router]);

    useEffect(() => {
        if (isAuthenticated) {
            loadConflicts();
        }
    }, [isAuthenticated]);

    const loadConflicts = async () => {
        setLoading(true);
        const validations = await getConflictedValidations();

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

        setConflicts(enriched);
        setLoading(false);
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
                    <h1 className="text-white text-2xl font-bold">Conflictos de Validación</h1>
                    <p className="text-gray-400 text-sm">
                        Tickets con problemas al sincronizar (ej: ya validados en servidor)
                    </p>
                </div>
            </header>

            <div className="max-w-4xl mx-auto p-4 space-y-6">
                {/* Info Box */}
                <div className="bg-blue-900 border border-blue-700 text-white p-4 rounded-lg">
                    <p className="font-bold">ℹ️ ¿Qué es un conflicto?</p>
                    <p className="text-sm mt-2">
                        Un conflicto ocurre cuando intentas validar un ticket offline que ya fue
                        validado en el servidor por otro scanner. El ticket NO se valida dos veces.
                    </p>
                </div>

                {/* Empty State */}
                {conflicts.length === 0 && (
                    <div className="bg-gray-800 rounded-xl p-12 text-center">
                        <p className="text-6xl mb-4">✓</p>
                        <p className="text-white text-xl font-bold mb-2">No hay conflictos</p>
                        <p className="text-gray-400">
                            Todas las validaciones se sincronizaron correctamente
                        </p>
                    </div>
                )}

                {/* Conflicts List */}
                {conflicts.length > 0 && (
                    <div className="space-y-3">
                        {conflicts.map((validation) => (
                            <div
                                key={validation.id}
                                className="bg-gray-800 rounded-lg p-4 border-l-4 border-red-500"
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

                                        <div className="mt-3 bg-red-900/50 border border-red-700 rounded p-3">
                                            <p className="text-red-200 text-sm font-medium">
                                                ⚠️ Motivo del conflicto:
                                            </p>
                                            <p className="text-red-300 text-sm mt-1">
                                                {validation.conflictReason ||
                                                    'Ticket ya validado en servidor'}
                                            </p>
                                        </div>

                                        <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                                            <span>
                                                🕐{' '}
                                                {new Date(
                                                    validation.validatedAt
                                                ).toLocaleString()}
                                            </span>
                                            {validation.syncedAt && (
                                                <span>
                                                    🔄{' '}
                                                    {new Date(validation.syncedAt).toLocaleString()}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="ml-4">
                                        <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full">
                                            CONFLICTO
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Resolution Tips */}
                {conflicts.length > 0 && (
                    <div className="bg-gray-800 rounded-lg p-6">
                        <p className="text-white font-bold mb-3">💡 Acciones recomendadas:</p>
                        <ul className="text-gray-300 text-sm space-y-2">
                            <li>
                                • <strong>No es un error:</strong> El ticket fue validado en otro
                                scanner primero
                            </li>
                            <li>
                                • <strong>Acción:</strong> Informar al comprador que ya ingresó
                                con ese ticket
                            </li>
                            <li>
                                • <strong>Registro:</strong> Esta validación queda registrada como
                                intento
                            </li>
                        </ul>
                    </div>
                )}
            </div>
        </main>
    );
}

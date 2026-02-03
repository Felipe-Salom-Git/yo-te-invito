'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useScannerStore } from '@/lib/scanner-store';
import { api } from '@/lib/api';
import {
    initDB,
    downloadEventTickets,
    getTicketById,
    hasEventData,
    getEventMetadata,
    addValidationToQueue,
    updateTicketStatus,
    getStats,
} from '@/lib/offline-db';
import { isOnline, syncPendingValidations, setupAutoSync } from '@/lib/offline-sync';

interface Event {
    id: string;
    name: string;
    date: string;
    location: string;
    capacity: number;
}

interface ValidationResult {
    success: boolean;
    message?: string;
    error?: string;
    offline?: boolean;
    data?: {
        ticket?: any;
        alreadyValidated?: boolean;
    };
}

export default function ScannerPage() {
    const router = useRouter();
    const {
        user,
        isAuthenticated,
        isLoading,
        selectedEventId,
        setSelectedEvent,
        isOfflineMode,
        setOfflineMode,
        hasEventData: hasData,
        setHasEventData,
        logout,
    } = useScannerStore();

    const [events, setEvents] = useState<Event[]>([]);
    const [qrInput, setQrInput] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [validating, setValidating] = useState(false);
    const [searching, setSearching] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [validatedCount, setValidatedCount] = useState(0);
    const [stats, setStats] = useState({ pendingCount: 0, conflictCount: 0, ticketsCount: 0 });
    const [eventMetadata, setEventMetadata] = useState<any>(null);

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, isLoading, router]);

    useEffect(() => {
        if (isAuthenticated) {
            initDB();
            loadEvents();
            loadStats();
            setOfflineMode(!isOnline());

            // Setup auto-sync
            const cleanup = setupAutoSync((result) => {
                console.log('Auto-sync completed:', result);
                loadStats();
            });

            // Listen to online/offline events
            const handleOnline = () => setOfflineMode(false);
            const handleOffline = () => setOfflineMode(true);

            window.addEventListener('online', handleOnline);
            window.addEventListener('offline', handleOffline);

            return () => {
                cleanup?.();
                window.removeEventListener('online', handleOnline);
                window.removeEventListener('offline', handleOffline);
            };
        }
    }, [isAuthenticated, setOfflineMode]);

    useEffect(() => {
        if (selectedEventId) {
            checkEventData();
            loadValidatedCount();
        }
    }, [selectedEventId]);

    const loadEvents = async () => {
        const response = await api.get<Event[]>('/events/public');
        if (response.success && response.data) {
            setEvents(response.data.filter((e: any) => e.status === 'publicado'));
        }
    };

    const loadStats = async () => {
        const s = await getStats();
        setStats(s);
    };

    const checkEventData = async () => {
        if (!selectedEventId) return;
        const hasLocal = await hasEventData(selectedEventId);
        setHasEventData(hasLocal);

        if (hasLocal) {
            const metadata = await getEventMetadata(selectedEventId);
            setEventMetadata(metadata);
        } else {
            setEventMetadata(null);
        }
    };

    const loadValidatedCount = async () => {
        if (selectedEventId) {
            const response = await api.get(`/scanner/search?eventId=${selectedEventId}`);
            if (response.success && response.data) {
                const validated = response.data.filter(
                    (t: any) => t.status === 'VALIDADO'
                ).length;
                setValidatedCount(validated);
            }
        }
    };

    const handleDownloadDataset = async () => {
        if (!selectedEventId) return;

        setDownloading(true);
        try {
            const response = await api.get(`/scanner/search?eventId=${selectedEventId}`);
            if (response.success && response.data) {
                await downloadEventTickets(selectedEventId, response.data);
                await checkEventData();
                await loadStats();
                alert(`✓ Dataset descargado: ${response.data.length} tickets`);
            } else {
                alert('Error al descargar dataset');
            }
        } catch (error) {
            alert('Error al descargar dataset');
        } finally {
            setDownloading(false);
        }
    };

    const handleValidate = async () => {
        if (!qrInput.trim()) return;
        if (!selectedEventId) {
            setValidationResult({
                success: false,
                error: 'Selecciona un evento primero',
            });
            return;
        }

        setValidating(true);
        setValidationResult(null);

        try {
            // Check if online
            if (isOnline() && !isOfflineMode) {
                // Online validation
                const response = await api.post<any>('/scanner/validate', {
                    ticketId: qrInput.trim(),
                    eventId: selectedEventId,
                });

                setValidationResult(response);

                if (response.success) {
                    setQrInput('');
                    loadValidatedCount();
                    loadStats();
                }
            } else {
                // Offline validation
                if (!hasData) {
                    setValidationResult({
                        success: false,
                        error: 'Dataset no descargado. Necesitas internet.',
                    });
                    return;
                }

                const ticket = await getTicketById(qrInput.trim());

                if (!ticket) {
                    setValidationResult({
                        success: false,
                        error: 'Ticket no encontrado en dataset local',
                        offline: true,
                    });
                    return;
                }

                if (ticket.eventId !== selectedEventId) {
                    setValidationResult({
                        success: false,
                        error: 'Ticket no pertenece a este evento',
                        offline: true,
                    });
                    return;
                }

                if (ticket.status === 'VALIDADO') {
                    setValidationResult({
                        success: false,
                        error: 'Ticket ya validado localmente',
                        offline: true,
                        data: { alreadyValidated: true },
                    });
                    return;
                }

                if (ticket.status !== 'ACTIVO') {
                    setValidationResult({
                        success: false,
                        error: `Ticket ${ticket.status} - no se puede validar`,
                        offline: true,
                    });
                    return;
                }

                // Valid! Add to offline queue
                await addValidationToQueue(ticket.id, selectedEventId);
                await updateTicketStatus(ticket.id, 'VALIDADO');

                setValidationResult({
                    success: true,
                    message: '✓ Ticket validado OFFLINE (en cola de sync)',
                    offline: true,
                    data: { ticket },
                });

                setQrInput('');
                await loadStats();
            }
        } catch (error) {
            setValidationResult({
                success: false,
                error: 'Error al validar',
            });
        } finally {
            setValidating(false);
        }
    };

    const handleSync = async () => {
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
            await loadStats();
            await loadValidatedCount();
        } catch (error) {
            alert('Error al sincronizar');
        } finally {
            setSyncing(false);
        }
    };

    const handleSearch = async () => {
        if (!searchInput.trim()) return;
        if (!selectedEventId) {
            setSearchResults([]);
            return;
        }

        setSearching(true);

        try {
            const response = await api.get(
                `/scanner/search?eventId=${selectedEventId}&query=${encodeURIComponent(searchInput)}`
            );

            if (response.success && response.data) {
                setSearchResults(response.data);
            } else {
                setSearchResults([]);
            }
        } catch (error) {
            setSearchResults([]);
        } finally {
            setSearching(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const styles: Record<string, string> = {
            ACTIVO: 'bg-green-500 text-white',
            VALIDADO: 'bg-blue-500 text-white',
            REVOCADO: 'bg-red-500 text-white',
            BLOQUEADO: 'bg-orange-500 text-white',
            ANULADO: 'bg-gray-500 text-white',
        };
        return (
            <span
                className={`px-3 py-1 text-sm font-bold rounded-full ${styles[status] || 'bg-gray-500 text-white'}`}
            >
                {status}
            </span>
        );
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-white text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p>Cargando...</p>
                </div>
            </div>
        );
    }

    const selectedEvent = events.find((e) => e.id === selectedEventId);

    return (
        <main className="min-h-screen bg-gray-900 pb-20">
            {/* Header */}
            <header className="bg-gray-800 border-b border-gray-700 p-4">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-white text-xl font-bold flex items-center gap-2">
                            🎫 Scanner
                            {isOfflineMode && (
                                <span className="px-2 py-1 bg-orange-600 text-white text-xs rounded-full">
                                    OFFLINE
                                </span>
                            )}
                            {!isOfflineMode && (
                                <span className="px-2 py-1 bg-green-600 text-white text-xs rounded-full">
                                    ONLINE
                                </span>
                            )}
                        </h1>
                        <p className="text-gray-400 text-sm">
                            {user?.firstName} {user?.lastName}
                        </p>
                    </div>
                    <button
                        onClick={logout}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                    >
                        Salir
                    </button>
                </div>
            </header>

            <div className="max-w-4xl mx-auto p-4 space-y-6">
                {/* Stats Pills */}
                <div className="flex gap-2 overflow-x-auto">
                    <Link
                        href="/scanner/pendientes"
                        className="px-4 py-2 bg-yellow-600 text-white rounded-full text-sm font-bold hover:bg-yellow-700 transition whitespace-nowrap"
                    >
                        🕐 Pendientes: {stats.pendingCount}
                    </Link>
                    <Link
                        href="/scanner/conflictos"
                        className="px-4 py-2 bg-red-600 text-white rounded-full text-sm font-bold hover:bg-red-700 transition whitespace-nowrap"
                    >
                        ⚠️ Conflictos: {stats.conflictCount}
                    </Link>
                    {stats.ticketsCount > 0 && (
                        <span className="px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-bold whitespace-nowrap">
                            💾 Dataset: {stats.ticketsCount} tickets
                        </span>
                    )}
                </div>

                {/* Event Selector */}
                <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
                    <label className="block text-white font-medium mb-3">Seleccionar Evento</label>
                    <select
                        value={selectedEventId || ''}
                        onChange={(e) => setSelectedEvent(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg border-2 border-gray-600 focus:border-blue-500 outline-none text-lg"
                    >
                        <option value="">-- Selecciona un evento --</option>
                        {events.map((event) => (
                            <option key={event.id} value={event.id}>
                                {event.name} - {new Date(event.date).toLocaleDateString()}
                            </option>
                        ))}
                    </select>

                    {/* Download Dataset Button */}
                    {selectedEventId && !isOfflineMode && (
                        <div className="mt-4">
                            {!hasData ? (
                                <button
                                    onClick={handleDownloadDataset}
                                    disabled={downloading}
                                    className="w-full px-4 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                                >
                                    {downloading
                                        ? '⬇️ Descargando...'
                                        : '⬇️ Descargar Dataset (para offline)'}
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <div className="flex-1 px-4 py-3 bg-green-700 text-white font-bold rounded-lg text-center">
                                        ✓ Dataset descargado
                                        {eventMetadata && (
                                            <span className="block text-xs opacity-80">
                                                {new Date(
                                                    eventMetadata.downloadedAt
                                                ).toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        onClick={handleDownloadDataset}
                                        disabled={downloading}
                                        className="px-4 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                                    >
                                        🔄
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Sync Button */}
                    {stats.pendingCount > 0 && !isOfflineMode && (
                        <button
                            onClick={handleSync}
                            disabled={syncing}
                            className="w-full mt-2 px-4 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                        >
                            {syncing
                                ? '🔄 Sincronizando...'
                                : `🔄 Sincronizar (${stats.pendingCount} pendientes)`}
                        </button>
                    )}
                </div>

                {/* Counter */}
                {selectedEvent && (
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 shadow-lg">
                        <div className="flex items-center justify-between text-white">
                            <div>
                                <p className="text-sm opacity-90">Validados / Aforo</p>
                                <p className="text-4xl font-bold mt-1">
                                    {validatedCount} / {selectedEvent.capacity}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm opacity-90">Ocupación</p>
                                <p className="text-3xl font-bold mt-1">
                                    {Math.round((validatedCount / selectedEvent.capacity) * 100)}%
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 w-full bg-white/20 rounded-full h-3">
                            <div
                                className="bg-white h-3 rounded-full transition-all"
                                style={{
                                    width: `${Math.min((validatedCount / selectedEvent.capacity) * 100, 100)}%`,
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* QR Validator */}
                <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
                    <label className="block text-white font-medium mb-3">
                        Código QR / Ticket ID
                    </label>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={qrInput}
                            onChange={(e) => setQrInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleValidate()}
                            placeholder="Escanea o pega el código"
                            className="flex-1 px-4 py-4 bg-gray-700 text-white rounded-lg border-2 border-gray-600 focus:border-blue-500 outline-none text-lg"
                        />
                        <button
                            onClick={handleValidate}
                            disabled={validating || !selectedEventId}
                            className="px-8 py-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {validating ? '...' : 'Validar'}
                        </button>
                    </div>

                    {/* Validation Result */}
                    {validationResult && (
                        <div
                            className={`mt-4 p-6 rounded-lg ${
                                validationResult.success ? 'bg-green-500' : 'bg-red-500'
                            }`}
                        >
                            <p className="text-white text-2xl font-bold text-center">
                                {validationResult.success ? '✓ VÁLIDO' : '✕ INVÁLIDO'}
                            </p>
                            {validationResult.offline && (
                                <p className="text-white text-center mt-1 text-sm opacity-90">
                                    (Modo Offline)
                                </p>
                            )}
                            <p className="text-white text-center mt-2">
                                {validationResult.message || validationResult.error}
                            </p>
                            {validationResult.data?.ticket && (
                                <div className="mt-4 text-white text-sm space-y-1">
                                    <p>
                                        <strong>Nombre:</strong>{' '}
                                        {validationResult.data.ticket.buyerFirstName}{' '}
                                        {validationResult.data.ticket.buyerLastName}
                                    </p>
                                    <p>
                                        <strong>DNI:</strong>{' '}
                                        {validationResult.data.ticket.buyerDni || 'N/A'}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Search */}
                <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
                    <label className="block text-white font-medium mb-3">
                        Buscar por DNI o Nombre
                    </label>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            placeholder="DNI o nombre"
                            className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-lg border-2 border-gray-600 focus:border-blue-500 outline-none"
                        />
                        <button
                            onClick={handleSearch}
                            disabled={searching || !selectedEventId}
                            className="px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                        >
                            {searching ? '...' : '🔍 Buscar'}
                        </button>
                    </div>

                    {/* Search Results */}
                    {searchResults.length > 0 && (
                        <div className="mt-4 space-y-2">
                            {searchResults.map((ticket) => (
                                <div
                                    key={ticket.id}
                                    className="bg-gray-700 p-4 rounded-lg flex items-center justify-between"
                                >
                                    <div>
                                        <p className="text-white font-medium">
                                            {ticket.buyerFirstName} {ticket.buyerLastName}
                                        </p>
                                        <p className="text-gray-400 text-sm">
                                            DNI: {ticket.buyerDni || 'N/A'}
                                        </p>
                                        <p className="text-gray-400 text-xs mt-1">
                                            Código: {ticket.code || ticket.id.slice(0, 8)}
                                        </p>
                                    </div>
                                    <div>{getStatusBadge(ticket.status)}</div>
                                </div>
                            ))}
                        </div>
                    )}

                    {searchInput && searchResults.length === 0 && !searching && (
                        <p className="text-gray-400 text-center mt-4">No se encontraron tickets</p>
                    )}
                </div>
            </div>
        </main>
    );
}

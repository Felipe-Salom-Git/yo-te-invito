/**
 * Offline sync logic
 */

import { api } from './api';
import {
    getPendingValidations,
    markValidationSynced,
    markValidationConflict,
    updateTicketStatus,
} from './offline-db';

export interface SyncResult {
    success: boolean;
    synced: number;
    conflicts: number;
    errors: number;
    details: Array<{
        validationId: number;
        ticketId: string;
        status: 'synced' | 'conflict' | 'error';
        message?: string;
    }>;
}

/**
 * Check if online
 */
export function isOnline(): boolean {
    return typeof navigator !== 'undefined' && navigator.onLine;
}

/**
 * Sync pending validations to server
 * 
 * Endpoint: POST /scanner/sync
 * Body: {
 *   validations: [
 *     {
 *       ticketId: string,
 *       eventId: string,
 *       validatedAt: number (timestamp),
 *       location?: string
 *     }
 *   ]
 * }
 * 
 * Expected Response: {
 *   success: true,
 *   data: {
 *     results: [
 *       {
 *         ticketId: string,
 *         success: boolean,
 *         conflict?: boolean,
 *         message?: string
 *       }
 *     ]
 *   }
 * }
 */
export async function syncPendingValidations(): Promise<SyncResult> {
    if (!isOnline()) {
        return {
            success: false,
            synced: 0,
            conflicts: 0,
            errors: 0,
            details: [],
        };
    }

    const pending = await getPendingValidations();

    if (pending.length === 0) {
        return {
            success: true,
            synced: 0,
            conflicts: 0,
            errors: 0,
            details: [],
        };
    }

    const result: SyncResult = {
        success: true,
        synced: 0,
        conflicts: 0,
        errors: 0,
        details: [],
    };

    try {
        // Prepare payload
        const payload = {
            validations: pending.map((v) => ({
                ticketId: v.ticketId,
                eventId: v.eventId,
                validatedAt: v.validatedAt,
                location: v.location,
            })),
        };

        // Call sync endpoint
        const response = await api.post<{
            results: Array<{
                ticketId: string;
                success: boolean;
                conflict?: boolean;
                message?: string;
            }>;
        }>('/scanner/sync', payload);

        if (response.success && response.data?.results) {
            // Process each result
            for (let i = 0; i < pending.length; i++) {
                const validation = pending[i];
                const serverResult = response.data.results[i];

                if (serverResult.success) {
                    // Successfully synced
                    await markValidationSynced(validation.id!);
                    await updateTicketStatus(validation.ticketId, 'VALIDADO');
                    result.synced++;
                    result.details.push({
                        validationId: validation.id!,
                        ticketId: validation.ticketId,
                        status: 'synced',
                    });
                } else if (serverResult.conflict) {
                    // Conflict detected
                    await markValidationConflict(
                        validation.id!,
                        serverResult.message || 'Ticket ya validado en servidor'
                    );
                    result.conflicts++;
                    result.details.push({
                        validationId: validation.id!,
                        ticketId: validation.ticketId,
                        status: 'conflict',
                        message: serverResult.message,
                    });
                } else {
                    // Other error
                    result.errors++;
                    result.details.push({
                        validationId: validation.id!,
                        ticketId: validation.ticketId,
                        status: 'error',
                        message: serverResult.message,
                    });
                }
            }
        } else {
            // API endpoint not implemented yet - use fallback
            result.success = false;
            result.errors = pending.length;

            // TODO: Remove this fallback when API endpoint is ready
            console.warn('⚠️ POST /scanner/sync not implemented. Using fallback.');

            // Fallback: validate each ticket individually
            for (const validation of pending) {
                try {
                    const validateResponse = await api.post('/scanner/validate', {
                        ticketId: validation.ticketId,
                        eventId: validation.eventId,
                    });

                    if (validateResponse.success) {
                        await markValidationSynced(validation.id!);
                        await updateTicketStatus(validation.ticketId, 'VALIDADO');
                        result.synced++;
                        result.details.push({
                            validationId: validation.id!,
                            ticketId: validation.ticketId,
                            status: 'synced',
                        });
                    } else if (
                        validateResponse.error?.includes('ya validado') ||
                        validateResponse.error?.includes('already validated')
                    ) {
                        await markValidationConflict(
                            validation.id!,
                            validateResponse.error
                        );
                        result.conflicts++;
                        result.details.push({
                            validationId: validation.id!,
                            ticketId: validation.ticketId,
                            status: 'conflict',
                            message: validateResponse.error,
                        });
                    } else {
                        result.errors++;
                        result.details.push({
                            validationId: validation.id!,
                            ticketId: validation.ticketId,
                            status: 'error',
                            message: validateResponse.error,
                        });
                    }
                } catch (error) {
                    result.errors++;
                    result.details.push({
                        validationId: validation.id!,
                        ticketId: validation.ticketId,
                        status: 'error',
                        message: error instanceof Error ? error.message : 'Error desconocido',
                    });
                }
            }

            result.success = true; // Fallback completed
        }
    } catch (error) {
        result.success = false;
        result.errors = pending.length;
        console.error('Sync error:', error);
    }

    return result;
}

/**
 * Auto-sync when coming back online
 */
export function setupAutoSync(onSyncComplete?: (result: SyncResult) => void) {
    if (typeof window === 'undefined') return;

    const handleOnline = async () => {
        console.log('🌐 Back online - starting auto-sync...');
        const result = await syncPendingValidations();
        console.log('✅ Auto-sync complete:', result);
        onSyncComplete?.(result);
    };

    window.addEventListener('online', handleOnline);

    return () => {
        window.removeEventListener('online', handleOnline);
    };
}

/**
 * IndexedDB utilities for offline scanner
 * Uses idb library for better Promise-based API
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface ScannerDB extends DBSchema {
    tickets: {
        key: string; // ticketId
        value: {
            id: string;
            eventId: string;
            code: string;
            buyerFirstName: string;
            buyerLastName: string;
            buyerDni: string;
            buyerEmail: string;
            status: string;
            price: number;
            downloadedAt: number;
        };
        indexes: {
            'by-event': string; // eventId
            'by-status': string;
        };
    };
    validations: {
        key: number; // auto-increment
        value: {
            id?: number;
            ticketId: string;
            eventId: string;
            validatedAt: number;
            synced: boolean;
            syncedAt?: number;
            conflict?: boolean;
            conflictReason?: string;
            location?: string;
        };
        indexes: {
            'by-synced': number; // 0 = pending, 1 = synced
            'by-event': string;
            'by-conflict': number; // 0 = no conflict, 1 = conflict
        };
    };
    metadata: {
        key: string; // eventId
        value: {
            eventId: string;
            downloadedAt: number;
            ticketCount: number;
        };
    };
}

let dbInstance: IDBPDatabase<ScannerDB> | null = null;

/**
 * Initialize database
 */
export async function initDB(): Promise<IDBPDatabase<ScannerDB>> {
    if (dbInstance) return dbInstance;

    dbInstance = await openDB<ScannerDB>('scanner-offline', 1, {
        upgrade(db) {
            // Tickets store
            if (!db.objectStoreNames.contains('tickets')) {
                const ticketsStore = db.createObjectStore('tickets', { keyPath: 'id' });
                ticketsStore.createIndex('by-event', 'eventId');
                ticketsStore.createIndex('by-status', 'status');
            }

            // Validations queue store
            if (!db.objectStoreNames.contains('validations')) {
                const validationsStore = db.createObjectStore('validations', {
                    keyPath: 'id',
                    autoIncrement: true,
                });
                validationsStore.createIndex('by-synced', 'synced');
                validationsStore.createIndex('by-event', 'eventId');
                validationsStore.createIndex('by-conflict', 'conflict');
            }

            // Metadata store
            if (!db.objectStoreNames.contains('metadata')) {
                db.createObjectStore('metadata', { keyPath: 'eventId' });
            }
        },
    });

    return dbInstance;
}

/**
 * Download and save tickets for an event
 */
export async function downloadEventTickets(eventId: string, tickets: any[]): Promise<void> {
    const db = await initDB();
    const tx = db.transaction(['tickets', 'metadata'], 'readwrite');

    // Clear existing tickets for this event
    const existingKeys = await tx.objectStore('tickets').index('by-event').getAllKeys(eventId);
    for (const key of existingKeys) {
        await tx.objectStore('tickets').delete(key);
    }

    // Save new tickets
    const now = Date.now();
    for (const ticket of tickets) {
        await tx.objectStore('tickets').put({
            id: ticket.id,
            eventId,
            code: ticket.code,
            buyerFirstName: ticket.buyerFirstName,
            buyerLastName: ticket.buyerLastName,
            buyerDni: ticket.buyerDni,
            buyerEmail: ticket.buyerEmail,
            status: ticket.status,
            price: ticket.price,
            downloadedAt: now,
        });
    }

    // Update metadata
    await tx.objectStore('metadata').put({
        eventId,
        downloadedAt: now,
        ticketCount: tickets.length,
    });

    await tx.done;
}

/**
 * Get ticket by ID (for offline validation)
 */
export async function getTicketById(ticketId: string): Promise<any | null> {
    const db = await initDB();
    return (await db.get('tickets', ticketId)) || null;
}

/**
 * Get all tickets for an event
 */
export async function getEventTickets(eventId: string): Promise<any[]> {
    const db = await initDB();
    return await db.getAllFromIndex('tickets', 'by-event', eventId);
}

/**
 * Check if event has downloaded tickets
 */
export async function hasEventData(eventId: string): Promise<boolean> {
    const db = await initDB();
    const metadata = await db.get('metadata', eventId);
    return !!metadata;
}

/**
 * Get metadata for event
 */
export async function getEventMetadata(eventId: string) {
    const db = await initDB();
    return await db.get('metadata', eventId);
}

/**
 * Add validation to offline queue
 */
export async function addValidationToQueue(
    ticketId: string,
    eventId: string,
    location?: string
): Promise<number> {
    const db = await initDB();
    const id = await db.add('validations', {
        ticketId,
        eventId,
        validatedAt: Date.now(),
        synced: false,
        location,
    });
    return id;
}

/**
 * Get pending validations (not synced)
 */
export async function getPendingValidations(): Promise<any[]> {
    const db = await initDB();
    return await db.getAllFromIndex('validations', 'by-synced', 0);
}

/**
 * Get conflicted validations
 */
export async function getConflictedValidations(): Promise<any[]> {
    const db = await initDB();
    return await db.getAllFromIndex('validations', 'by-conflict', 1);
}

/**
 * Mark validation as synced
 */
export async function markValidationSynced(id: number): Promise<void> {
    const db = await initDB();
    const validation = await db.get('validations', id);
    if (validation) {
        validation.synced = true;
        validation.syncedAt = Date.now();
        await db.put('validations', validation);
    }
}

/**
 * Mark validation as conflict
 */
export async function markValidationConflict(id: number, reason: string): Promise<void> {
    const db = await initDB();
    const validation = await db.get('validations', id);
    if (validation) {
        validation.conflict = true;
        validation.conflictReason = reason;
        await db.put('validations', validation);
    }
}

/**
 * Update ticket status locally
 */
export async function updateTicketStatus(ticketId: string, status: string): Promise<void> {
    const db = await initDB();
    const ticket = await db.get('tickets', ticketId);
    if (ticket) {
        ticket.status = status;
        await db.put('tickets', ticket);
    }
}

/**
 * Clear all data (for testing)
 */
export async function clearAllData(): Promise<void> {
    const db = await initDB();
    await db.clear('tickets');
    await db.clear('validations');
    await db.clear('metadata');
}

/**
 * Get stats
 */
export async function getStats() {
    const db = await initDB();
    const pendingCount = (await getPendingValidations()).length;
    const conflictCount = (await getConflictedValidations()).length;
    const ticketsCount = await db.count('tickets');

    return {
        pendingCount,
        conflictCount,
        ticketsCount,
    };
}

import { type ClassValue, clsx } from "clsx";

/**
 * Merge class names with clsx
 */
export function cn(...inputs: ClassValue[]) {
    return clsx(inputs);
}

/**
 * Format date to readable string
 */
export function formatDate(date: string | Date): string {
    const d = typeof date === "string" ? new Date(date) : date;
    return new Intl.DateTimeFormat("es-AR", {
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(d);
}

/**
 * Format date to short string
 */
export function formatDateShort(date: string | Date): string {
    const d = typeof date === "string" ? new Date(date) : date;
    return new Intl.DateTimeFormat("es-AR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(d);
}

/**
 * Format currency in ARS
 */
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        minimumFractionDigits: 0,
    }).format(amount);
}

/**
 * Check if event is in the past
 */
export function isEventPast(eventDate: string): boolean {
    return new Date(eventDate) < new Date();
}

/**
 * Check if event is active (today or in the near future)
 */
export function isEventActive(eventDate: string): boolean {
    const date = new Date(eventDate);
    const now = new Date();
    const daysDiff = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff >= 0 && daysDiff <= 7;
}

/**
 * Check if event is future (more than 7 days away)
 */
export function isEventFuture(eventDate: string): boolean {
    const date = new Date(eventDate);
    const now = new Date();
    const daysDiff = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff > 7;
}

/**
 * Generate a random ID
 */
export function generateId(): string {
    return Math.random().toString(36).substring(2, 11);
}

/**
 * Get status badge color
 */
export function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        pendiente: "bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200",
        aprobado: "bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200",
        pausado: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
        cancelado: "bg-danger-100 text-danger-800 dark:bg-danger-900 dark:text-danger-200",
        activa: "bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200",
        usada: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
        revocada: "bg-danger-100 text-danger-800 dark:bg-danger-900 dark:text-danger-200",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
}

/**
 * Get status label in Spanish
 */
export function getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        pendiente: "Pendiente",
        aprobado: "Aprobado",
        pausado: "Pausado",
        cancelado: "Cancelado",
        activa: "Activa",
        usada: "Usada",
        revocada: "Revocada",
    };
    return labels[status] || status;
}

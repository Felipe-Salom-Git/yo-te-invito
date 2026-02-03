/**
 * Formatting utilities for dates and other data
 */

import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';

/**
 * Safely format a date with validation
 * @param date - Date string, Date object, or null/undefined
 * @param formatStr - date-fns format string
 * @param fallback - Fallback text if date is invalid
 * @returns Formatted date string or fallback
 */
export function formatDate(
    date: string | Date | null | undefined,
    formatStr: string = "d 'de' MMMM, yyyy",
    fallback: string = 'Fecha no disponible'
): string {
    if (!date) return fallback;

    try {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        
        if (isNaN(dateObj.getTime())) {
            console.warn('Invalid date:', date);
            return fallback;
        }

        return format(dateObj, formatStr, { locale: es });
    } catch (error) {
        console.error('Error formatting date:', error, date);
        return fallback;
    }
}

/**
 * Format date and time separately
 * @param date - Date string, Date object, or null/undefined
 * @returns Object with formatted date and time, or fallbacks
 */
export function formatDateTime(
    date: string | Date | null | undefined
): { date: string; time: string } {
    if (!date) {
        return {
            date: 'Fecha no disponible',
            time: '--:--',
        };
    }

    try {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        
        if (isNaN(dateObj.getTime())) {
            return {
                date: 'Fecha inválida',
                time: '--:--',
            };
        }

        return {
            date: format(dateObj, "d 'de' MMMM, yyyy", { locale: es }),
            time: format(dateObj, 'HH:mm', { locale: es }),
        };
    } catch (error) {
        console.error('Error formatting date/time:', error, date);
        return {
            date: 'Error',
            time: '--:--',
        };
    }
}

/**
 * Format date for tables (shorter format)
 * @param date - Date string, Date object, or null/undefined
 * @returns Formatted date string
 */
export function formatDateShort(
    date: string | Date | null | undefined
): string {
    return formatDate(date, "d 'de' MMM, yyyy", 'Sin fecha');
}

/**
 * Format date with day of week
 * @param date - Date string, Date object, or null/undefined
 * @returns Formatted date string with day of week
 */
export function formatDateWithDay(
    date: string | Date | null | undefined
): string {
    return formatDate(date, "EEEE d 'de' MMMM, yyyy", 'Fecha no disponible');
}

/**
 * Check if a date is valid
 * @param date - Date string, Date object, or null/undefined
 * @returns true if date is valid, false otherwise
 */
export function isValidDate(date: string | Date | null | undefined): boolean {
    if (!date) return false;
    
    try {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        return !isNaN(dateObj.getTime());
    } catch {
        return false;
    }
}

import { z } from 'zod';

/**
 * Validation Schemas
 * Centralized Zod schemas for request validation
 */

// ============================================
// AUTH SCHEMAS
// ============================================

export const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

// ============================================
// EVENT SCHEMAS
// ============================================

export const createEventSchema = z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    description: z.string().optional(),
    venue: z.string().min(3, 'Venue is required'),
    address: z.string().min(3, 'Address is required'),
    city: z.string().min(2, 'City is required'),
    province: z.string().min(2, 'Province is required'),
    country: z.string().default('Argentina'),
    startDate: z.string().datetime('Invalid start date'),
    endDate: z.string().datetime('Invalid end date').optional(),
    imageUrl: z.string().url('Invalid image URL').optional(),
    bannerUrl: z.string().url('Invalid banner URL').optional(),
    capacity: z.number().int().positive('Capacity must be positive').optional(),
    minAge: z.number().int().min(0).max(100).optional(),
});

export const createTandaSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    description: z.string().optional(),
    price: z.number().positive('Price must be positive'),
    currency: z.string().default('ARS'),
    capacity: z.number().int().positive('Capacity must be positive'),
    saleStart: z.string().datetime('Invalid sale start date'),
    saleEnd: z.string().datetime('Invalid sale end date'),
    order: z.number().int().default(0),
});

// ============================================
// PURCHASE SCHEMAS
// ============================================

export const holdStockSchema = z.object({
    eventId: z.string().cuid('Invalid event ID'),
    tandaId: z.string().cuid('Invalid tanda ID'),
    quantity: z.number().int().min(1).max(10, 'Maximum 10 tickets per transaction'),
});

export const releaseStockSchema = z.object({
    holdId: z.string().cuid('Invalid hold ID'),
});

export const createOrderSchema = z.object({
    holdId: z.string().cuid('Invalid hold ID'),
    buyerData: z.object({
        firstName: z.string().min(2, 'First name is required'),
        lastName: z.string().min(2, 'Last name is required'),
        email: z.string().email('Invalid email'),
        dni: z.string().optional(),
        phone: z.string().optional(),
    }),
});

// ============================================
// PAYMENT SCHEMAS
// ============================================

export const createPaymentSchema = z.object({
    orderId: z.string().cuid('Invalid order ID'),
    paymentMethod: z.string().optional(),
});

// ============================================
// TICKET SCHEMAS
// ============================================

export const revokeTicketSchema = z.object({
    reason: z.string().min(5, 'Reason must be at least 5 characters'),
});

// ============================================
// SCANNER SCHEMAS
// ============================================

export const validateTicketSchema = z.object({
    qrData: z.string().optional(),
    ticketId: z.string().cuid('Invalid ticket ID').optional(),
    location: z.string().optional(),
}).refine(data => data.qrData || data.ticketId, {
    message: 'Either qrData or ticketId must be provided',
});

export const searchTicketSchema = z.object({
    dni: z.string().optional(),
    name: z.string().optional(),
    email: z.string().email('Invalid email').optional(),
}).refine(data => data.dni || data.name || data.email, {
    message: 'At least one search parameter is required',
});

// ============================================
// RESALE SCHEMAS
// ============================================

export const listResaleSchema = z.object({
    ticketId: z.string().cuid('Invalid ticket ID'),
    price: z.number().positive('Price must be positive'),
    expiresAt: z.string().datetime('Invalid expiration date').optional(),
});

export const buyResaleSchema = z.object({
    listingId: z.string().cuid('Invalid listing ID'),
    buyerData: z.object({
        firstName: z.string().min(2, 'First name is required'),
        lastName: z.string().min(2, 'Last name is required'),
        email: z.string().email('Invalid email'),
        dni: z.string().optional(),
    }),
});

// ============================================
// QUERY PARAMS SCHEMAS
// ============================================

export const paginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
});

export const eventFiltersSchema = z.object({
    city: z.string().optional(),
    isActive: z.coerce.boolean().optional(),
    isPublished: z.coerce.boolean().optional(),
    minDate: z.string().datetime().optional(),
    maxDate: z.string().datetime().optional(),
});

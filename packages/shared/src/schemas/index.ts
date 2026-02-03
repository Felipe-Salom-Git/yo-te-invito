/**
 * Shared Zod Schemas - Aligned with Prisma Schema
 * Standard: UPPERCASE for enums (matching database)
 */

import { z } from 'zod';

// ============================================
// USER SCHEMAS
// ============================================

export const roleSchema = z.enum(['ADMIN', 'PRODUCTORA', 'RRPP', 'SCANNER', 'USER']);

export const userSchema = z.object({
    id: z.string().cuid(),
    email: z.string().email(),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    dni: z.string().optional().nullable(),
    phone: z.string().optional().nullable(),
    role: roleSchema,
    isActive: z.boolean(),
    lastLogin: z.date().optional().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const loginSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
});

export const registerSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
    firstName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
    lastName: z.string().min(2, 'El apellido debe tener al menos 2 caracteres'),
    dni: z.string().optional(),
    phone: z.string().optional(),
});

// ============================================
// EVENT SCHEMAS
// ============================================

export const eventSchema = z.object({
    id: z.string().cuid(),
    name: z.string().min(1),
    description: z.string().optional().nullable(),
    venue: z.string().min(1),
    address: z.string().min(1),
    city: z.string().min(1),
    province: z.string().min(1),
    country: z.string().default('Argentina'),
    startDate: z.date(),
    endDate: z.date().optional().nullable(),
    imageUrl: z.string().url().optional().nullable(),
    bannerUrl: z.string().url().optional().nullable(),
    isActive: z.boolean(),
    isPublished: z.boolean(),
    capacity: z.number().int().positive().optional().nullable(),
    minAge: z.number().int().min(0).max(100).optional().nullable(),
    createdById: z.string().cuid(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const createEventSchema = z.object({
    name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
    description: z.string().optional(),
    venue: z.string().min(3, 'El venue es requerido'),
    address: z.string().min(3, 'La dirección es requerida'),
    city: z.string().min(2, 'La ciudad es requerida'),
    province: z.string().min(2, 'La provincia es requerida'),
    country: z.string().default('Argentina'),
    startDate: z.string().datetime('Fecha de inicio inválida'),
    endDate: z.string().datetime('Fecha de fin inválida').optional(),
    imageUrl: z.string().url('URL de imagen inválida').optional(),
    bannerUrl: z.string().url('URL de banner inválida').optional(),
    capacity: z.number().int().positive('La capacidad debe ser positiva').optional(),
    minAge: z.number().int().min(0).max(100).optional(),
});

export const updateEventSchema = createEventSchema.partial();

// ============================================
// TANDA SCHEMAS
// ============================================

export const tandaSchema = z.object({
    id: z.string().cuid(),
    eventId: z.string().cuid(),
    name: z.string().min(1),
    description: z.string().optional().nullable(),
    price: z.number().positive(),
    currency: z.string().default('ARS'),
    capacity: z.number().int().positive(),
    available: z.number().int().nonnegative(),
    saleStart: z.date(),
    saleEnd: z.date(),
    isActive: z.boolean(),
    order: z.number().int().default(0),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const createTandaSchema = z.object({
    name: z.string().min(2, 'El nombre es requerido'),
    description: z.string().optional(),
    price: z.number().positive('El precio debe ser positivo'),
    currency: z.string().default('ARS'),
    capacity: z.number().int().positive('La capacidad debe ser positiva'),
    saleStart: z.string().datetime('Fecha de inicio inválida'),
    saleEnd: z.string().datetime('Fecha de fin inválida'),
    order: z.number().int().default(0),
});

// ============================================
// TICKET SCHEMAS
// ============================================

export const ticketStatusSchema = z.enum([
    'EMITIDO',
    'ACTIVO',
    'EN_VALIDACION',
    'VALIDADO',
    'BLOQUEADO',
    'ANULADO',
    'REVOCADO',
]);

export const ticketSchema = z.object({
    id: z.string().cuid(),
    eventId: z.string().cuid(),
    tandaId: z.string().cuid().optional().nullable(),
    orderId: z.string().cuid().optional().nullable(),
    ownerId: z.string().cuid().optional().nullable(),
    code: z.string(),
    qrData: z.string(),
    status: ticketStatusSchema,
    price: z.number().positive(),
    currency: z.string(),
    holderName: z.string().optional().nullable(),
    holderDni: z.string().optional().nullable(),
    holderEmail: z.string().email().optional().nullable(),
    validatedAt: z.date().optional().nullable(),
    validatedBy: z.string().cuid().optional().nullable(),
    isTransferable: z.boolean(),
    metadata: z.any().optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const revokeTicketSchema = z.object({
    reason: z.string().min(5, 'El motivo debe tener al menos 5 caracteres'),
});

// ============================================
// ORDER SCHEMAS
// ============================================

export const orderStatusSchema = z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED']);

export const orderSchema = z.object({
    id: z.string().cuid(),
    userId: z.string().cuid(),
    orderNumber: z.string(),
    status: orderStatusSchema,
    subtotal: z.number().positive(),
    fees: z.number().nonnegative(),
    total: z.number().positive(),
    currency: z.string(),
    expiresAt: z.date().optional().nullable(),
    metadata: z.any().optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const createOrderSchema = z.object({
    holdId: z.string().cuid('ID de hold inválido'),
    buyerData: z.object({
        firstName: z.string().min(2, 'El nombre es requerido'),
        lastName: z.string().min(2, 'El apellido es requerido'),
        email: z.string().email('Email inválido'),
        dni: z.string().optional(),
        phone: z.string().optional(),
    }),
});

// ============================================
// PAYMENT SCHEMAS
// ============================================

export const paymentStatusSchema = z.enum(['PENDING', 'APPROVED', 'FAILED']);

export const paymentGatewaySchema = z.enum(['mercadopago', 'getnet']);

export const paymentSchema = z.object({
    id: z.string().cuid(),
    orderId: z.string().cuid(),
    paymentMethod: z.string(),
    externalId: z.string().optional().nullable(),
    status: paymentStatusSchema,
    amount: z.number().positive(),
    currency: z.string(),
    payerEmail: z.string().email().optional().nullable(),
    payerName: z.string().optional().nullable(),
    payerDni: z.string().optional().nullable(),
    metadata: z.any().optional(),
    errorMessage: z.string().optional().nullable(),
    paidAt: z.date().optional().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const createPaymentSchema = z.object({
    orderId: z.string().cuid('ID de orden inválido'),
    paymentMethod: z.string().optional(),
});

// ============================================
// STOCK HOLD SCHEMAS
// ============================================

export const holdStockSchema = z.object({
    eventId: z.string().cuid('ID de evento inválido'),
    tandaId: z.string().cuid('ID de tanda inválido'),
    quantity: z.number().int().min(1).max(10, 'Máximo 10 tickets por transacción'),
});

export const releaseStockSchema = z.object({
    holdId: z.string().cuid('ID de hold inválido'),
});

// ============================================
// SCANNER SCHEMAS
// ============================================

export const scanResultSchema = z.enum([
    'success',
    'already_used',
    'invalid',
    'revoked',
    'blocked',
    'not_active',
    'too_early',
]);

export const validateTicketSchema = z.object({
    qrData: z.string().optional(),
    ticketId: z.string().cuid('ID de ticket inválido').optional(),
    location: z.string().optional(),
}).refine(data => data.qrData || data.ticketId, {
    message: 'Se debe proporcionar qrData o ticketId',
});

export const searchTicketSchema = z.object({
    dni: z.string().optional(),
    name: z.string().optional(),
    email: z.string().email('Email inválido').optional(),
}).refine(data => data.dni || data.name || data.email, {
    message: 'Se debe proporcionar al menos un parámetro de búsqueda',
});

export const scanLogSchema = z.object({
    id: z.string().cuid(),
    ticketId: z.string().cuid(),
    eventId: z.string().cuid(),
    scannerId: z.string().cuid(),
    scanResult: z.string(),
    location: z.string().optional().nullable(),
    deviceInfo: z.any().optional(),
    notes: z.string().optional().nullable(),
    metadata: z.any().optional(),
    scannedAt: z.date(),
});

// ============================================
// RESALE SCHEMAS
// ============================================

export const resaleStatusSchema = z.enum(['AVAILABLE', 'SOLD', 'CANCELLED', 'EXPIRED']);

export const resaleListingSchema = z.object({
    id: z.string().cuid(),
    ticketId: z.string().cuid(),
    sellerId: z.string().cuid(),
    buyerId: z.string().cuid().optional().nullable(),
    price: z.number().positive(),
    currency: z.string(),
    status: resaleStatusSchema,
    listedAt: z.date(),
    soldAt: z.date().optional().nullable(),
    expiresAt: z.date().optional().nullable(),
    notes: z.string().optional().nullable(),
    metadata: z.any().optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const listResaleSchema = z.object({
    ticketId: z.string().cuid('ID de ticket inválido'),
    price: z.number().positive('El precio debe ser positivo'),
    expiresAt: z.string().datetime('Fecha de expiración inválida').optional(),
});

export const buyResaleSchema = z.object({
    listingId: z.string().cuid('ID de listing inválido'),
    buyerData: z.object({
        firstName: z.string().min(2, 'El nombre es requerido'),
        lastName: z.string().min(2, 'El apellido es requerido'),
        email: z.string().email('Email inválido'),
        dni: z.string().optional(),
    }),
});

// ============================================
// AUDIT LOG SCHEMAS
// ============================================

export const auditLogSchema = z.object({
    id: z.string().cuid(),
    userId: z.string().cuid(),
    action: z.string(),
    entity: z.string(),
    entityId: z.string(),
    oldValue: z.any().optional(),
    newValue: z.any().optional(),
    reason: z.string().optional().nullable(),
    ipAddress: z.string().optional().nullable(),
    userAgent: z.string().optional().nullable(),
    metadata: z.any().optional(),
    createdAt: z.date(),
});

// ============================================
// LEDGER SCHEMAS
// ============================================

export const ledgerEntryTypeSchema = z.enum([
    'ticket_created',
    'ticket_activated',
    'ticket_validated',
    'ticket_transferred',
    'ticket_revoked',
]);

export const ledgerEntrySchema = z.object({
    id: z.string().cuid(),
    eventId: z.string().cuid(),
    ticketId: z.string().cuid().optional().nullable(),
    entryType: z.string(),
    previousHash: z.string().optional().nullable(),
    currentHash: z.string(),
    data: z.any(),
    signature: z.string().optional().nullable(),
    verified: z.boolean(),
    createdAt: z.date(),
});

// ============================================
// QR PAYLOAD SCHEMA
// ============================================

export const qrPayloadSchema = z.object({
    ticketId: z.string().cuid(),
    eventId: z.string().cuid(),
    timestamp: z.number().int().positive(),
    nonce: z.string(),
});

// ============================================
// PAGINATION SCHEMAS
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

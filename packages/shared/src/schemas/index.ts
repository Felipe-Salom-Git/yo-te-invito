import { z } from 'zod';

// User schemas
export const roleSchema = z.enum(['admin', 'productora', 'user']);

export const userSchema = z.object({
    id: z.string().cuid(),
    email: z.string().email(),
    name: z.string().min(1),
    role: roleSchema,
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const createUserSchema = z.object({
    email: z.string().email(),
    name: z.string().min(1),
    password: z.string().min(8),
    role: roleSchema.default('user'),
});

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

// Event schemas
export const eventStatusSchema = z.enum([
    'pendiente',
    'aprobado',
    'pausado',
    'cancelado',
]);

export const eventSchema = z.object({
    id: z.string().cuid(),
    name: z.string().min(1),
    description: z.string().nullable(),
    date: z.date(),
    location: z.string().min(1),
    capacity: z.number().int().positive(),
    status: eventStatusSchema,
    imageUrl: z.string().url().nullable(),
    category: z.string().nullable(),
    featured: z.boolean(),
    productoraId: z.string().cuid(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const createEventSchema = z.object({
    name: z.string().min(1, 'El nombre es requerido'),
    description: z.string().optional(),
    date: z.string().datetime(),
    location: z.string().min(1, 'La ubicación es requerida'),
    capacity: z.number().int().positive('La capacidad debe ser positiva'),
    imageUrl: z.string().url().optional(),
    category: z.string().optional(),
    featured: z.boolean().default(false),
});

export const updateEventSchema = createEventSchema.partial();

export const updateEventStatusSchema = z.object({
    status: eventStatusSchema,
});

// Tanda schemas
export const tandaSchema = z.object({
    id: z.string().cuid(),
    name: z.string().min(1),
    price: z.number().positive(),
    quota: z.number().int().positive(),
    eventId: z.string().cuid(),
    createdAt: z.date(),
});

export const createTandaSchema = z.object({
    name: z.string().min(1, 'El nombre de la tanda es requerido'),
    price: z.number().positive('El precio debe ser positivo'),
    quota: z.number().int().positive('El cupo debe ser positivo'),
});

// Ticket schemas
export const ticketStatusSchema = z.enum([
    'RESERVED',
    'PENDING_PAYMENT',
    'PAID',
    'ACTIVE',
    'USED',
    'REVOKED',
    'TRANSFERRED',
    'EXPIRED',
    'FAILED',
]);

export const ticketSchema = z.object({
    id: z.string().cuid(),
    orderId: z.string().cuid(),
    eventId: z.string().cuid(),
    tandaId: z.string().cuid(),
    status: ticketStatusSchema,
    qrCode: z.string().nullable(),
    qrCodeUrl: z.string().url().nullable(),
    usedAt: z.date().nullable(),
    validatedBy: z.string().cuid().nullable(),
    transferredFrom: z.string().cuid().nullable(),
    transferredTo: z.string().cuid().nullable(),
    transferredAt: z.date().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Order schemas
export const orderSchema = z.object({
    id: z.string().cuid(),
    userId: z.string().cuid(),
    eventId: z.string().cuid(),
    status: ticketStatusSchema,
    quantity: z.number().int().positive(),
    totalAmount: z.number().positive(),
    paymentGateway: z.enum(['getnet', 'mercadopago']).nullable(),
    paymentId: z.string().nullable(),
    paidAt: z.date().nullable(),
    invoiceId: z.string().cuid().nullable(),
    expiresAt: z.date(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const createOrderSchema = z.object({
    eventId: z.string().cuid(),
    tandaId: z.string().cuid(),
    quantity: z.number().int().positive().max(10, 'Máximo 10 entradas por compra'),
});

// Payment schemas
export const paymentGatewaySchema = z.enum(['getnet', 'mercadopago']);

export const paymentStatusSchema = z.enum([
    'pending',
    'approved',
    'rejected',
    'cancelled',
]);

export const paymentSchema = z.object({
    id: z.string().cuid(),
    orderId: z.string().cuid(),
    gateway: paymentGatewaySchema,
    gatewayPaymentId: z.string(),
    amount: z.number().positive(),
    currency: z.string(),
    status: paymentStatusSchema,
    metadata: z.record(z.any()),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const createPaymentSchema = z.object({
    orderId: z.string().cuid(),
    gateway: paymentGatewaySchema,
});

// Invoice schemas
export const invoiceSchema = z.object({
    id: z.string().cuid(),
    orderId: z.string().cuid(),
    invoiceNumber: z.string(),
    pdfUrl: z.string().url(),
    amount: z.number().positive(),
    createdAt: z.date(),
});

// Resale schemas
export const resaleStatusSchema = z.enum([
    'PENDING',
    'COMPLETED',
    'CANCELLED',
    'EXPIRED',
]);

export const resaleSchema = z.object({
    id: z.string().cuid(),
    ticketId: z.string().cuid(),
    sellerId: z.string().cuid(),
    buyerId: z.string().cuid().nullable(),
    newBuyerEmail: z.string().email(),
    originalPrice: z.number().positive(),
    platformFee: z.number().nonnegative(),
    sellerRefund: z.number().nonnegative(),
    status: resaleStatusSchema,
    expiresAt: z.date(),
    completedAt: z.date().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const createResaleSchema = z.object({
    ticketId: z.string().cuid(),
    newBuyerEmail: z.string().email(),
});

// Scanner schemas
export const qrPayloadSchema = z.object({
    ticketId: z.string().cuid(),
    eventId: z.string().cuid(),
    timestamp: z.number().int().positive(),
    nonce: z.string(),
});

export const validateTicketSchema = z.object({
    qrCodeData: z.string().min(1),
    eventId: z.string().cuid(),
});

export const scanLogSchema = z.object({
    id: z.string().uuid(),
    ticketId: z.string().cuid(),
    eventId: z.string().cuid(),
    validatorId: z.string().cuid(),
    scannedAt: z.date(),
    status: z.enum(['success', 'failed', 'duplicate']),
    failureReason: z.string().nullable(),
    syncStatus: z.enum(['pending', 'synced']),
    createdAt: z.date(),
});

export const syncScanSchema = z.object({
    id: z.string().uuid(),
    ticketId: z.string().cuid(),
    eventId: z.string().cuid(),
    validatorId: z.string().cuid(),
    scannedAt: z.date(),
    status: z.enum(['success', 'failed', 'duplicate']),
    failureReason: z.string().nullable(),
});

/**
 * Shared Types - Aligned with Prisma Schema
 * Standard: UPPERCASE for enums (matching database)
 */

// ============================================
// USER TYPES
// ============================================

export type Role = 'ADMIN' | 'PRODUCTORA' | 'RRPP' | 'SCANNER' | 'USER';

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    dni?: string | null;
    phone?: string | null;
    role: Role;
    isActive: boolean;
    lastLogin?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// EVENT TYPES
// ============================================

export interface Event {
    id: string;
    name: string;
    description?: string | null;
    venue: string;
    address: string;
    city: string;
    province: string;
    country: string;
    startDate: Date;
    endDate?: Date | null;
    imageUrl?: string | null;
    bannerUrl?: string | null;
    isActive: boolean;
    isPublished: boolean;
    capacity?: number | null;
    minAge?: number | null;
    createdById: string;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// TANDA TYPES
// ============================================

export interface Tanda {
    id: string;
    eventId: string;
    name: string;
    description?: string | null;
    price: number;
    currency: string;
    capacity: number;
    available: number;
    saleStart: Date;
    saleEnd: Date;
    isActive: boolean;
    order: number;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// TICKET TYPES
// ============================================

export type TicketStatus =
    | 'EMITIDO'       // Emitted but not paid
    | 'ACTIVO'        // Paid and valid
    | 'EN_VALIDACION' // Being validated at door
    | 'VALIDADO'      // Validated and used
    | 'BLOQUEADO'     // Blocked temporarily
    | 'ANULADO'       // Cancelled by user
    | 'REVOCADO';     // Revoked by admin

export interface Ticket {
    id: string;
    eventId: string;
    tandaId?: string | null;
    orderId?: string | null;
    ownerId?: string | null;
    code: string;
    qrData: string;
    status: TicketStatus;
    price: number;
    currency: string;
    holderName?: string | null;
    holderDni?: string | null;
    holderEmail?: string | null;
    validatedAt?: Date | null;
    validatedBy?: string | null;
    isTransferable: boolean;
    metadata?: any;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// ORDER TYPES
// ============================================

export type OrderStatus =
    | 'PENDING'    // Pending payment
    | 'CONFIRMED'  // Payment confirmed
    | 'CANCELLED'  // Cancelled
    | 'EXPIRED';   // Timeout expired

export interface Order {
    id: string;
    userId: string;
    orderNumber: string;
    status: OrderStatus;
    subtotal: number;
    fees: number;
    total: number;
    currency: string;
    expiresAt?: Date | null;
    metadata?: any;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// PAYMENT TYPES
// ============================================

export type PaymentStatus =
    | 'PENDING'   // Pending payment
    | 'APPROVED'  // Payment approved
    | 'FAILED';   // Payment failed

export type PaymentGateway = 'mercadopago' | 'getnet';

export interface Payment {
    id: string;
    orderId: string;
    paymentMethod: string;
    externalId?: string | null;
    status: PaymentStatus;
    amount: number;
    currency: string;
    payerEmail?: string | null;
    payerName?: string | null;
    payerDni?: string | null;
    metadata?: any;
    errorMessage?: string | null;
    paidAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// STOCK HOLD TYPES
// ============================================

export interface StockHold {
    id: string;
    orderId: string;
    eventId: string;
    tandaId?: string | null;
    quantity: number;
    expiresAt: Date;
    released: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// SCAN LOG TYPES
// ============================================

export type ScanResult = 'success' | 'already_used' | 'invalid' | 'revoked' | 'blocked' | 'not_active' | 'too_early';

export interface ScanLog {
    id: string;
    ticketId: string;
    eventId: string;
    scannerId: string;
    scanResult: string;
    location?: string | null;
    deviceInfo?: any;
    notes?: string | null;
    metadata?: any;
    scannedAt: Date;
}

// ============================================
// RESALE TYPES
// ============================================

export type ResaleStatus =
    | 'AVAILABLE'  // Available for purchase
    | 'SOLD'       // Sold
    | 'CANCELLED'  // Cancelled by seller
    | 'EXPIRED';   // Expired

export interface ResaleListing {
    id: string;
    ticketId: string;
    sellerId: string;
    buyerId?: string | null;
    price: number;
    currency: string;
    status: ResaleStatus;
    listedAt: Date;
    soldAt?: Date | null;
    expiresAt?: Date | null;
    notes?: string | null;
    metadata?: any;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// AUDIT LOG TYPES
// ============================================

export interface AuditLog {
    id: string;
    userId: string;
    action: string;
    entity: string;
    entityId: string;
    oldValue?: any;
    newValue?: any;
    reason?: string | null;
    ipAddress?: string | null;
    userAgent?: string | null;
    metadata?: any;
    createdAt: Date;
}

// ============================================
// LEDGER TYPES
// ============================================

export type LedgerEntryType =
    | 'ticket_created'
    | 'ticket_activated'
    | 'ticket_validated'
    | 'ticket_transferred'
    | 'ticket_revoked';

export interface LedgerEntry {
    id: string;
    eventId: string;
    ticketId?: string | null;
    entryType: string;
    previousHash?: string | null;
    currentHash: string;
    data: any;
    signature?: string | null;
    verified: boolean;
    createdAt: Date;
}

// ============================================
// VALIDATION TYPES
// ============================================

export interface ValidationResult {
    success: boolean;
    result: ScanResult;
    message: string;
    ticket?: {
        code: string;
        holderName?: string | null;
        holderDni?: string | null;
        event: string;
        tanda?: string | null;
        validatedAt?: Date;
    };
}

// ============================================
// QR PAYLOAD TYPES
// ============================================

export interface QRPayload {
    ticketId: string;
    eventId: string;
    timestamp: number;
    nonce: string;
}

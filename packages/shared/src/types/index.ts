// User types
export type Role = 'admin' | 'productora' | 'user';

export interface User {
    id: string;
    email: string;
    name: string;
    role: Role;
    createdAt: Date;
    updatedAt: Date;
}

// Event types
export type EventStatus = 'pendiente' | 'aprobado' | 'pausado' | 'cancelado';

export interface Event {
    id: string;
    name: string;
    description: string | null;
    date: Date;
    location: string;
    capacity: number;
    status: EventStatus;
    imageUrl: string | null;
    category: string | null;
    featured: boolean;
    productoraId: string;
    createdAt: Date;
    updatedAt: Date;
}

// Tanda (Ticket Tier) types
export interface Tanda {
    id: string;
    name: string;
    price: number;
    quota: number;
    eventId: string;
    createdAt: Date;
}

// Ticket types
export type TicketStatus =
    | 'RESERVED' // Temporary hold (5 min)
    | 'PENDING_PAYMENT' // Payment initiated (15 min)
    | 'PAID' // Payment confirmed, pending invoice
    | 'ACTIVE' // Ready to use
    | 'USED' // Scanned at door
    | 'REVOKED' // Cancelled by admin/productora
    | 'TRANSFERRED' // In resale process
    | 'EXPIRED' // Reservation/payment timeout
    | 'FAILED'; // Payment failed

export interface Ticket {
    id: string;
    orderId: string;
    eventId: string;
    tandaId: string;
    status: TicketStatus;
    qrCode: string | null;
    qrCodeUrl: string | null;
    usedAt: Date | null;
    validatedBy: string | null;
    transferredFrom: string | null;
    transferredTo: string | null;
    transferredAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

// Order types
export interface Order {
    id: string;
    userId: string;
    eventId: string;
    status: TicketStatus;
    quantity: number;
    totalAmount: number;
    paymentGateway: PaymentGateway | null;
    paymentId: string | null;
    paidAt: Date | null;
    invoiceId: string | null;
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

// Payment types
export type PaymentGateway = 'getnet' | 'mercadopago';

export type PaymentStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface Payment {
    id: string;
    orderId: string;
    gateway: PaymentGateway;
    gatewayPaymentId: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    metadata: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}

export interface PaymentProvider {
    createPayment(params: CreatePaymentParams): Promise<PaymentResponse>;
    verifyWebhook(signature: string, body: any): boolean;
    processWebhook(data: any): Promise<PaymentConfirmation>;
}

export interface CreatePaymentParams {
    amount: number;
    currency: string;
    description: string;
    customer: {
        email: string;
        name: string;
    };
    metadata: Record<string, any>;
    successUrl: string;
    cancelUrl: string;
}

export interface PaymentResponse {
    id: string;
    status: PaymentStatus;
    paymentUrl: string;
}

export interface PaymentConfirmation {
    id: string;
    status: PaymentStatus;
    metadata: Record<string, any>;
}

// Invoice types
export interface Invoice {
    id: string;
    orderId: string;
    invoiceNumber: string;
    pdfUrl: string;
    amount: number;
    createdAt: Date;
}

// Resale types
export type ResaleStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';

export interface Resale {
    id: string;
    ticketId: string;
    sellerId: string;
    buyerId: string | null;
    newBuyerEmail: string;
    originalPrice: number;
    platformFee: number;
    sellerRefund: number;
    status: ResaleStatus;
    expiresAt: Date;
    completedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

// Scanner types
export interface QRPayload {
    ticketId: string;
    eventId: string;
    timestamp: number;
    nonce: string;
}

export interface ValidationResult {
    valid: boolean;
    reason?: string;
    ticket?: Ticket;
    usedAt?: Date;
}

export interface ScanLog {
    id: string;
    ticketId: string;
    eventId: string;
    validatorId: string;
    scannedAt: Date;
    status: 'success' | 'failed' | 'duplicate';
    failureReason: string | null;
    syncStatus: 'pending' | 'synced';
    createdAt: Date;
}

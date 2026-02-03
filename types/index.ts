// User types
export type Role = "admin" | "productora";

export interface User {
    id: string;
    role: Role;
    name: string;
    email: string;
}

// Event types
export type EventStatus = "pendiente" | "aprobado" | "pausado" | "cancelado" | "proximamente";

export interface Tanda {
    id: string;
    name: string;
    price: number;
    quota: number;
    sold: number;
}

export interface Event {
    id: string;
    name: string;
    date: string;
    location: string;
    capacity: number;
    status: EventStatus;
    productoraId: string;
    tandas: Tanda[];
    createdAt: string;
    // New public fields
    image?: string;
    category?: string;
    featured?: boolean;
    description?: string;
}

// Ticket types
export type TicketStatus = "activa" | "usada" | "revocada";
export type TicketOrigin = "general" | "rrpp_a" | "rrpp_b" | "cortesia";

export interface Ticket {
    id: string;
    eventId: string;
    buyerName: string;
    dni: string;
    type: string;
    status: TicketStatus;
    origin: TicketOrigin;
    createdAt: string;
    usedAt?: string;
}

// Store types
export interface AppState {
    currentUser: User | null;
    events: Event[];
    tickets: Ticket[];

    // Auth actions
    login: (user: User) => void;
    logout: () => void;

    // Event actions
    addEvent: (event: Omit<Event, "id" | "createdAt">) => void;
    updateEventStatus: (eventId: string, status: EventStatus) => void;
    getEventById: (eventId: string) => Event | undefined;
    getEventsByProductora: (productoraId: string) => Event[];

    // Ticket actions
    addTicket: (ticket: Omit<Ticket, "id" | "createdAt">) => void;
    updateTicketStatus: (ticketId: string, status: TicketStatus) => void;
    getTicketsByEvent: (eventId: string) => Ticket[];
    revokeTicket: (ticketId: string) => void;
}

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AppState, Event, Ticket, User, EventStatus, TicketStatus } from "@/types";
import { MOCK_EVENTS, MOCK_TICKETS } from "@/lib/mockData";
import { generateId } from "@/lib/utils";

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            currentUser: null,
            events: MOCK_EVENTS,
            tickets: MOCK_TICKETS,

            // Auth actions
            login: (user: User) => {
                set({ currentUser: user });
            },

            logout: () => {
                set({ currentUser: null });
            },

            // Event actions
            addEvent: (eventData) => {
                const newEvent: Event = {
                    ...eventData,
                    id: `evt-${generateId()}`,
                    createdAt: new Date().toISOString(),
                    tandas: eventData.tandas.map((tanda) => ({
                        ...tanda,
                        id: `tanda-${generateId()}`,
                        sold: 0,
                    })),
                };
                set((state) => ({
                    events: [...state.events, newEvent],
                }));
            },

            updateEventStatus: (eventId: string, status: EventStatus) => {
                set((state) => ({
                    events: state.events.map((event) =>
                        event.id === eventId ? { ...event, status } : event
                    ),
                }));
            },

            getEventById: (eventId: string) => {
                return get().events.find((event) => event.id === eventId);
            },

            getEventsByProductora: (productoraId: string) => {
                return get().events.filter((event) => event.productoraId === productoraId);
            },

            // Ticket actions
            addTicket: (ticketData) => {
                const newTicket: Ticket = {
                    ...ticketData,
                    id: `ticket-${generateId()}`,
                    createdAt: new Date().toISOString(),
                };
                set((state) => ({
                    tickets: [...state.tickets, newTicket],
                }));

                // Update tanda sold count
                const event = get().getEventById(ticketData.eventId);
                if (event) {
                    const tanda = event.tandas.find((t) => t.name === ticketData.type);
                    if (tanda) {
                        set((state) => ({
                            events: state.events.map((e) =>
                                e.id === event.id
                                    ? {
                                        ...e,
                                        tandas: e.tandas.map((t) =>
                                            t.id === tanda.id ? { ...t, sold: t.sold + 1 } : t
                                        ),
                                    }
                                    : e
                            ),
                        }));
                    }
                }
            },

            updateTicketStatus: (ticketId: string, status: TicketStatus) => {
                set((state) => ({
                    tickets: state.tickets.map((ticket) =>
                        ticket.id === ticketId
                            ? {
                                ...ticket,
                                status,
                                usedAt: status === "usada" ? new Date().toISOString() : ticket.usedAt,
                            }
                            : ticket
                    ),
                }));
            },

            getTicketsByEvent: (eventId: string) => {
                return get().tickets.filter((ticket) => ticket.eventId === eventId);
            },

            revokeTicket: (ticketId: string) => {
                get().updateTicketStatus(ticketId, "revocada");
            },
        }),
        {
            name: "yo-te-invito-storage",
            partialize: (state) => ({
                currentUser: state.currentUser,
                events: state.events,
                tickets: state.tickets,
            }),
        }
    )
);

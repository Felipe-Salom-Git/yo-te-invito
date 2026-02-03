/**
 * Scanner Auth Store
 */

import { create } from 'zustand';
import { api } from './api';

interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
}

interface ScannerState {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    selectedEventId: string | null;
    isOfflineMode: boolean;
    hasEventData: boolean;

    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    checkAuth: () => Promise<void>;
    setSelectedEvent: (eventId: string) => void;
    setOfflineMode: (offline: boolean) => void;
    setHasEventData: (hasData: boolean) => void;
}

export const useScannerStore = create<ScannerState>((set) => ({
    user: null,
    isLoading: false,
    isAuthenticated: false,
    selectedEventId: null,
    isOfflineMode: false,
    hasEventData: false,

    login: async (email: string, password: string) => {
        set({ isLoading: true });

        try {
            const response = await api.post<{
                token: string;
                user: User;
            }>('/auth/login', { email, password });

            if (response.success && response.data) {
                // Verify role is SCANNER
                if (response.data.user.role !== 'SCANNER') {
                    set({ isLoading: false });
                    return {
                        success: false,
                        error: 'Acceso denegado. Solo usuarios con rol Scanner',
                    };
                }

                api.setToken(response.data.token);

                set({
                    user: response.data.user,
                    isAuthenticated: true,
                    isLoading: false,
                });

                return { success: true };
            } else {
                set({ isLoading: false });
                return {
                    success: false,
                    error: response.error || 'Error al iniciar sesión',
                };
            }
        } catch (error) {
            set({ isLoading: false });
            return {
                success: false,
                error: 'Error al iniciar sesión',
            };
        }
    },

    logout: () => {
        api.removeToken();
        set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            selectedEventId: null,
        });
    },

    checkAuth: async () => {
        if (typeof window !== 'undefined' && !localStorage.getItem('scanner_token')) {
            set({ isLoading: false, isAuthenticated: false, user: null });
            return;
        }

        set({ isLoading: true });

        try {
            const response = await api.get<User>('/auth/me');

            if (response.success && response.data) {
                if (response.data.role !== 'SCANNER') {
                    api.removeToken();
                    set({
                        user: null,
                        isAuthenticated: false,
                        isLoading: false,
                    });
                    return;
                }

                set({
                    user: response.data,
                    isAuthenticated: true,
                    isLoading: false,
                });
            } else {
                api.removeToken();
                set({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
            }
        } catch (error) {
            api.removeToken();
            set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    },

    setSelectedEvent: (eventId: string) => {
        set({ selectedEventId: eventId });
    },

    setOfflineMode: (offline: boolean) => {
        set({ isOfflineMode: offline });
    },

    setHasEventData: (hasData: boolean) => {
        set({ hasEventData: hasData });
    },
}));

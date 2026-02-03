/**
 * Auth Store - Zustand store for authentication state
 */

import { create } from 'zustand';
import { api } from './api';
import type { User } from '@repo/shared/types';

interface AuthState {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;

    // Actions
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isLoading: false,
    isAuthenticated: false,

    /**
     * Login with email and password
     */
    login: async (email: string, password: string) => {
        set({ isLoading: true });

        try {
            const response = await api.post<{
                token: string;
                user: User;
            }>('/auth/login', { email, password });

            if (response.success && response.data) {
                // Save token
                api.setToken(response.data.token);

                // Update state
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
                    error: response.error || 'Login failed',
                };
            }
        } catch (error) {
            set({ isLoading: false });
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Login failed',
            };
        }
    },

    /**
     * Logout and clear session
     */
    logout: () => {
        api.removeToken();
        set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
        });
    },

    /**
     * Check if user is authenticated (fetch /auth/me)
     */
    checkAuth: async () => {
        // If no token, skip
        if (typeof window !== 'undefined' && !localStorage.getItem('token')) {
            set({ isLoading: false, isAuthenticated: false, user: null });
            return;
        }

        set({ isLoading: true });

        try {
            const response = await api.get<User>('/auth/me');

            if (response.success && response.data) {
                set({
                    user: response.data,
                    isAuthenticated: true,
                    isLoading: false,
                });
            } else {
                // Invalid token, clear it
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
}));

'use client';

import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
    id: string;
    type: ToastType;
    message: string;
}

interface ToastState {
    toasts: Toast[];
    addToast: (type: ToastType, message: string) => void;
    removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
    toasts: [],
    addToast: (type, message) => {
        const id = Math.random().toString(36).substring(7);
        set((state) => ({
            toasts: [...state.toasts, { id, type, message }],
        }));
        // Auto remove after 5 seconds
        setTimeout(() => {
            set((state) => ({
                toasts: state.toasts.filter((t) => t.id !== id),
            }));
        }, 5000);
    },
    removeToast: (id) =>
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        })),
}));

/**
 * Toast Container Component
 */
export function ToastContainer() {
    const { toasts, removeToast } = useToastStore();

    return (
        <div className="fixed bottom-4 right-4 z-50 space-y-2">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`
                        min-w-[300px] max-w-md p-4 rounded-lg shadow-lg
                        flex items-center justify-between gap-3
                        animate-in slide-in-from-right
                        ${
                            toast.type === 'success'
                                ? 'bg-green-600 text-white'
                                : toast.type === 'error'
                                ? 'bg-red-600 text-white'
                                : toast.type === 'warning'
                                ? 'bg-yellow-600 text-white'
                                : 'bg-blue-600 text-white'
                        }
                    `}
                >
                    <div className="flex items-center gap-3">
                        <span className="text-xl">
                            {toast.type === 'success'
                                ? '✓'
                                : toast.type === 'error'
                                ? '✕'
                                : toast.type === 'warning'
                                ? '⚠'
                                : 'ℹ'}
                        </span>
                        <p className="text-sm font-medium">{toast.message}</p>
                    </div>
                    <button
                        onClick={() => removeToast(toast.id)}
                        className="text-white hover:text-gray-200 transition"
                    >
                        ✕
                    </button>
                </div>
            ))}
        </div>
    );
}

/**
 * Toast helper functions
 */
export const toast = {
    success: (message: string) => useToastStore.getState().addToast('success', message),
    error: (message: string) => useToastStore.getState().addToast('error', message),
    info: (message: string) => useToastStore.getState().addToast('info', message),
    warning: (message: string) => useToastStore.getState().addToast('warning', message),
};

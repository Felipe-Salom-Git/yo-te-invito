'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/auth.store';

/**
 * Auth Provider - Checks authentication on mount
 * Wraps the app to restore session from token
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
    const checkAuth = useAuthStore((state) => state.checkAuth);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    return <>{children}</>;
}

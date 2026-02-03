'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth.store';
import type { Role } from '@repo/shared/types';

interface RoleGuardProps {
    children: React.ReactNode;
    allowedRoles: Role[];
    redirectTo?: string;
}

/**
 * Role Guard - Protects routes based on user role
 * Redirects if user doesn't have required role
 */
export function RoleGuard({ children, allowedRoles, redirectTo = '/login' }: RoleGuardProps) {
    const router = useRouter();
    const { user, isAuthenticated, isLoading } = useAuthStore();

    useEffect(() => {
        if (isLoading) return;

        // Not authenticated -> redirect to login
        if (!isAuthenticated) {
            router.push(redirectTo);
            return;
        }

        // Authenticated but wrong role -> redirect to home
        if (user && !allowedRoles.includes(user.role)) {
            router.push('/');
            return;
        }
    }, [isAuthenticated, isLoading, user, allowedRoles, redirectTo, router]);

    // Show loading state
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Verificando permisos...</p>
                </div>
            </div>
        );
    }

    // Show nothing while redirecting
    if (!isAuthenticated || (user && !allowedRoles.includes(user.role))) {
        return null;
    }

    // User has access
    return <>{children}</>;
}

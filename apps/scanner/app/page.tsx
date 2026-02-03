'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useScannerStore } from '@/lib/scanner-store';

export default function Home() {
    const router = useRouter();
    const { checkAuth, isAuthenticated, isLoading } = useScannerStore();

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    useEffect(() => {
        if (!isLoading) {
            if (isAuthenticated) {
                router.push('/scanner');
            } else {
                router.push('/login');
            }
        }
    }, [isAuthenticated, isLoading, router]);

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center">
            <div className="text-white text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p>Cargando Scanner...</p>
            </div>
        </div>
    );
}

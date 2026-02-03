'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Redirect /eventos to home page
 * This page exists to handle the case where users navigate to /eventos without an ID
 */
export default function EventosPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/');
    }, [router]);

    return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto"></div>
                <p className="mt-4 text-white">Redirigiendo...</p>
            </div>
        </div>
    );
}

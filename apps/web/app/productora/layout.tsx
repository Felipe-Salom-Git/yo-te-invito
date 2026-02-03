'use client';

import Link from 'next/link';
import { useAuthStore } from '@/lib/auth.store';
import { RoleGuard } from '@/components/role-guard';
import { ToastContainer } from '@/lib/toast';

export default function ProductoraLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuthStore();

    return (
        <RoleGuard allowedRoles={['PRODUCTORA']}>
            <div className="min-h-screen bg-gray-100">
                <ToastContainer />
                {/* Header */}
                <header className="bg-white shadow-sm border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-8">
                                <Link href="/" className="text-xl font-bold text-gray-900">
                                    Yo Te Invito
                                </Link>
                                <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm font-medium rounded-full">
                                    Panel Productora
                                </span>
                            </div>

                            <div className="flex items-center gap-4">
                                <span className="text-sm text-gray-600">
                                    {user?.firstName} {user?.lastName}
                                </span>
                                <button
                                    onClick={logout}
                                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
                                >
                                    Salir
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex gap-8">
                        {/* Sidebar */}
                        <aside className="w-64 flex-shrink-0">
                            <nav className="bg-white rounded-lg shadow-sm p-4 space-y-2">
                                <Link
                                    href="/productora"
                                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                                >
                                    📊 Dashboard
                                </Link>
                                <Link
                                    href="/productora/eventos"
                                    className="block px-4 py-2 text-purple-600 bg-purple-50 font-medium rounded-lg transition"
                                >
                                    🎉 Mis Eventos
                                </Link>
                                <Link
                                    href="/productora/eventos/crear"
                                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                                >
                                    ➕ Crear Evento
                                </Link>
                            </nav>
                        </aside>

                        {/* Main Content */}
                        <main className="flex-1">{children}</main>
                    </div>
                </div>
            </div>
        </RoleGuard>
    );
}

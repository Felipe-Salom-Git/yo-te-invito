'use client';

import { useAuthStore } from '@/lib/auth.store';

export default function ProductoraDashboard() {
    const { user } = useAuthStore();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel de Productora</h1>
                <p className="text-gray-600">
                    Bienvenida, {user?.firstName}. Gestiona tus eventos y ventas.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Mis Eventos</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">5</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🎉</span>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <span className="text-green-600 font-medium">3</span>
                        <span className="text-gray-600 ml-2">activos</span>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Tickets Vendidos</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">75</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🎫</span>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <span className="text-green-600 font-medium">83%</span>
                        <span className="text-gray-600 ml-2">de capacidad</span>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Ingresos</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">$600K</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">💰</span>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <span className="text-green-600 font-medium">+15%</span>
                        <span className="text-gray-600 ml-2">vs mes anterior</span>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Acciones Rápidas</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition text-left">
                        <div className="text-2xl mb-2">➕</div>
                        <h3 className="font-medium text-gray-900">Crear Evento</h3>
                        <p className="text-sm text-gray-600 mt-1">Publicar un nuevo evento</p>
                    </button>

                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-left">
                        <div className="text-2xl mb-2">🎫</div>
                        <h3 className="font-medium text-gray-900">Ver Ventas</h3>
                        <p className="text-sm text-gray-600 mt-1">Tickets vendidos por evento</p>
                    </button>

                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition text-left">
                        <div className="text-2xl mb-2">📊</div>
                        <h3 className="font-medium text-gray-900">Estadísticas</h3>
                        <p className="text-sm text-gray-600 mt-1">Analytics detallados</p>
                    </button>
                </div>
            </div>

            {/* My Events */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Mis Eventos</h2>
                <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition">
                        <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🎵</span>
                        </div>
                        <div className="flex-1">
                            <h3 className="font-medium text-gray-900">Fiesta Electrónica 2026</h3>
                            <p className="text-sm text-gray-500">15 Mar 2026 • Club Niceto</p>
                            <div className="mt-2 flex items-center gap-4 text-sm">
                                <span className="text-green-600 font-medium">✓ Publicado</span>
                                <span className="text-gray-600">300/1000 vendidos</span>
                            </div>
                        </div>
                        <button className="px-4 py-2 text-sm font-medium text-purple-600 border border-purple-600 rounded-lg hover:bg-purple-50 transition">
                            Gestionar
                        </button>
                    </div>

                    <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition">
                        <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🎭</span>
                        </div>
                        <div className="flex-1">
                            <h3 className="font-medium text-gray-900">Stand Up Comedy Night</h3>
                            <p className="text-sm text-gray-500">20 Abr 2026 • Teatro Colón</p>
                            <div className="mt-2 flex items-center gap-4 text-sm">
                                <span className="text-green-600 font-medium">✓ Publicado</span>
                                <span className="text-gray-600">250/500 vendidos</span>
                            </div>
                        </div>
                        <button className="px-4 py-2 text-sm font-medium text-purple-600 border border-purple-600 rounded-lg hover:bg-purple-50 transition">
                            Gestionar
                        </button>
                    </div>

                    <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition">
                        <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🎸</span>
                        </div>
                        <div className="flex-1">
                            <h3 className="font-medium text-gray-900">
                                Festival de Rock Argentino
                            </h3>
                            <p className="text-sm text-gray-500">10 May 2026 • Estadio Obras</p>
                            <div className="mt-2 flex items-center gap-4 text-sm">
                                <span className="text-yellow-600 font-medium">⏳ Pendiente</span>
                                <span className="text-gray-600">0/3000 vendidos</span>
                            </div>
                        </div>
                        <button className="px-4 py-2 text-sm font-medium text-purple-600 border border-purple-600 rounded-lg hover:bg-purple-50 transition">
                            Gestionar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

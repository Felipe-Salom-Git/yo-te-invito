'use client';

import { useAuthStore } from '@/lib/auth.store';

export default function AdminDashboard() {
    const { user } = useAuthStore();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel de Administración</h1>
                <p className="text-gray-600">
                    Bienvenido, {user?.firstName}. Gestiona todos los aspectos de la plataforma.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Eventos Activos</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">6</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🎉</span>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <span className="text-green-600 font-medium">+2</span>
                        <span className="text-gray-600 ml-2">este mes</span>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Usuarios</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">5</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">👥</span>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <span className="text-green-600 font-medium">100%</span>
                        <span className="text-gray-600 ml-2">activos</span>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Tickets Vendidos</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">90</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🎫</span>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <span className="text-green-600 font-medium">+12</span>
                        <span className="text-gray-600 ml-2">hoy</span>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Ingresos</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">$720K</p>
                        </div>
                        <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">💰</span>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <span className="text-green-600 font-medium">+8%</span>
                        <span className="text-gray-600 ml-2">vs mes anterior</span>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Acciones Rápidas</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-left">
                        <div className="text-2xl mb-2">✅</div>
                        <h3 className="font-medium text-gray-900">Aprobar Eventos</h3>
                        <p className="text-sm text-gray-600 mt-1">Revisar eventos pendientes</p>
                    </button>

                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition text-left">
                        <div className="text-2xl mb-2">🔗</div>
                        <h3 className="font-medium text-gray-900">Verificar Ledger</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Verificar integridad de cadena
                        </p>
                    </button>

                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition text-left">
                        <div className="text-2xl mb-2">📊</div>
                        <h3 className="font-medium text-gray-900">Ver Reportes</h3>
                        <p className="text-sm text-gray-600 mt-1">Estadísticas detalladas</p>
                    </button>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Actividad Reciente</h2>
                <div className="space-y-4">
                    <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            ✓
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">
                                Nuevo evento publicado
                            </p>
                            <p className="text-sm text-gray-500">
                                Fiesta Electrónica 2026 - hace 2 horas
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            🎫
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">12 tickets vendidos</p>
                            <p className="text-sm text-gray-500">
                                Tech Summit Argentina - hace 3 horas
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            👤
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">Nuevo usuario</p>
                            <p className="text-sm text-gray-500">
                                maria@example.com - hace 5 horas
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

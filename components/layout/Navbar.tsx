"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import Button from "@/components/ui/Button";

export default function Navbar() {
    const router = useRouter();
    const { currentUser, logout } = useAppStore();

    const handleLogout = () => {
        logout();
        document.cookie = "yo-te-invito-storage=; path=/; max-age=0";
        router.push("/login-simulado");
    };

    const isAdmin = currentUser?.role === "admin";

    return (
        <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo and Title */}
                    <div className="flex items-center space-x-8">
                        <Link href={currentUser ? (isAdmin ? "/admin" : "/productora") : "/"} className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg" />
                            <span className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                Yo Te Invito
                            </span>
                        </Link>

                        {/* Navigation Links */}
                        {currentUser && (
                            <div className="hidden md:flex items-center space-x-4">
                                {isAdmin ? (
                                    <>
                                        <Link
                                            href="/admin"
                                            className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                                        >
                                            Dashboard
                                        </Link>
                                        <Link
                                            href="/admin/eventos"
                                            className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                                        >
                                            Eventos
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/productora"
                                            className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                                        >
                                            Dashboard
                                        </Link>
                                        <Link
                                            href="/productora/eventos"
                                            className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                                        >
                                            Mis Eventos
                                        </Link>
                                        <Link
                                            href="/productora/eventos/nuevo"
                                            className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                                        >
                                            Crear Evento
                                        </Link>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {/* User Info and Logout */}
                    <div className="flex items-center space-x-4">
                        {currentUser ? (
                            <>
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                        {currentUser.name}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                                        {currentUser.role}
                                    </p>
                                </div>
                                <Button variant="ghost" size="sm" onClick={handleLogout}>
                                    Cerrar Sesión
                                </Button>
                            </>
                        ) : (
                            <Link href="/login-simulado">
                                <Button variant="primary" size="sm">
                                    Iniciar Sesión
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

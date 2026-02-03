'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/auth.store';

export default function LoginPage() {
    const router = useRouter();
    const { login, isAuthenticated, user } = useAuthStore();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated && user) {
            // Redirect based on role
            if (user.role === 'ADMIN') {
                router.push('/admin');
            } else if (user.role === 'PRODUCTORA') {
                router.push('/productora');
            } else {
                router.push('/');
            }
        }
    }, [isAuthenticated, user, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const result = await login(email, password);

        if (result.success) {
            // Redirect will happen via useEffect
        } else {
            setError(result.error || 'Error al iniciar sesión');
            setIsLoading(false);
        }
    };

    // Quick login buttons for demo
    const quickLogin = (demoEmail: string) => {
        setEmail(demoEmail);
        setPassword('demo1234');
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo/Title */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Yo Te Invito</h1>
                    <p className="text-gray-600">Ingresa a tu cuenta</p>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-xl shadow-xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                placeholder="tu@email.com"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
                                Contraseña
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                placeholder="••••••••"
                            />
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full px-4 py-3 text-white bg-blue-600 rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                        </button>
                    </form>

                    {/* Demo Accounts */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <p className="text-xs text-gray-500 text-center mb-3">
                            Cuentas de demostración (password: demo1234)
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => quickLogin('admin@yoteinvito.test')}
                                className="px-3 py-2 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition"
                            >
                                Admin
                            </button>
                            <button
                                onClick={() => quickLogin('productora@yoteinvito.test')}
                                className="px-3 py-2 text-xs font-medium text-purple-600 bg-purple-50 rounded hover:bg-purple-100 transition"
                            >
                                Productora
                            </button>
                            <button
                                onClick={() => quickLogin('scanner@yoteinvito.test')}
                                className="px-3 py-2 text-xs font-medium text-green-600 bg-green-50 rounded hover:bg-green-100 transition"
                            >
                                Scanner
                            </button>
                            <button
                                onClick={() => quickLogin('user@yoteinvito.test')}
                                className="px-3 py-2 text-xs font-medium text-gray-600 bg-gray-50 rounded hover:bg-gray-100 transition"
                            >
                                Usuario
                            </button>
                        </div>
                    </div>

                    {/* Back to Home */}
                    <div className="mt-6 text-center">
                        <Link
                            href="/"
                            className="text-sm text-gray-600 hover:text-gray-900 transition"
                        >
                            ← Volver al inicio
                        </Link>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="mt-6 text-center">
                    <p className="text-sm text-gray-500">
                        API:{' '}
                        <code className="bg-white px-2 py-1 rounded text-xs">
                            {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}
                        </code>
                    </p>
                </div>
            </div>
        </main>
    );
}

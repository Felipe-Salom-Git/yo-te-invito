// Example: Importing shared types for scanner
import { ValidationResult, QRPayload } from '@repo/shared';

export default function ScannerHome() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-900 text-white">
            <div className="max-w-md w-full">
                <h1 className="text-3xl font-bold mb-8 text-center">
                    Scanner PWA
                </h1>

                <div className="bg-gray-800 p-6 rounded-lg border-2 border-primary-500">
                    <div className="scanner-overlay aspect-square bg-gray-700 rounded-lg mb-4 flex items-center justify-center">
                        <div className="text-center">
                            <svg
                                className="w-24 h-24 mx-auto mb-4 text-primary-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                                />
                            </svg>
                            <p className="text-sm text-gray-400">
                                Escáner de QR listo
                            </p>
                        </div>
                        <div className="scan-line"></div>
                    </div>

                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-400">Estado:</span>
                            <span className="text-green-400">● Online</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400">Modo:</span>
                            <span>Offline-First</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400">Tickets en caché:</span>
                            <span>0</span>
                        </div>
                    </div>
                </div>

                <div className="mt-6 p-4 bg-blue-900/50 rounded border border-blue-700">
                    <p className="text-sm text-blue-200">
                        ✅ Tipos de @repo/shared importados correctamente
                    </p>
                </div>
            </div>
        </main>
    );
}

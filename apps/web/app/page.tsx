// Example: Importing shared types and schemas
import { Event, createEventSchema } from '@repo/shared';

export default function Home() {
    // Example usage of shared types
    const exampleEvent: Event = {
        id: 'example-id',
        name: 'Evento de Ejemplo',
        description: 'Descripción del evento',
        date: new Date(),
        location: 'Buenos Aires',
        capacity: 100,
        status: 'pendiente',
        imageUrl: null,
        category: 'Música',
        featured: false,
        productoraId: 'prod-id',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-24">
            <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
                <h1 className="text-4xl font-bold mb-8">
                    Yo Te Invito - Monorepo Setup ✅
                </h1>

                <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-lg">
                    <h2 className="text-2xl font-semibold mb-4">
                        Ejemplo de Importación Cross-Package
                    </h2>

                    <div className="space-y-2">
                        <p>
                            <strong>Evento:</strong> {exampleEvent.name}
                        </p>
                        <p>
                            <strong>Estado:</strong> {exampleEvent.status}
                        </p>
                        <p>
                            <strong>Capacidad:</strong> {exampleEvent.capacity}
                        </p>
                    </div>

                    <div className="mt-4 p-4 bg-green-100 dark:bg-green-900 rounded">
                        <p className="text-green-800 dark:text-green-200">
                            ✅ Los tipos de @repo/shared se importaron correctamente
                        </p>
                    </div>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-gray-300 dark:border-gray-700 p-4 rounded">
                        <h3 className="font-bold mb-2">Web App</h3>
                        <p className="text-sm">Puerto: 3000</p>
                    </div>

                    <div className="border border-gray-300 dark:border-gray-700 p-4 rounded">
                        <h3 className="font-bold mb-2">Scanner PWA</h3>
                        <p className="text-sm">Puerto: 3001</p>
                    </div>

                    <div className="border border-gray-300 dark:border-gray-700 p-4 rounded">
                        <h3 className="font-bold mb-2">API</h3>
                        <p className="text-sm">Puerto: 4000</p>
                    </div>
                </div>
            </div>
        </main>
    );
}

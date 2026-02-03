import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/auth-provider';

export const metadata: Metadata = {
    title: 'Yo Te Invito - Plataforma de Eventos',
    description: 'Plataforma de gestión y venta de entradas para eventos',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="es">
            <body>
                <AuthProvider>{children}</AuthProvider>
            </body>
        </html>
    );
}

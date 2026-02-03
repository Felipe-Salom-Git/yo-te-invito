"use client";

import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { USERS } from "@/lib/mockData";
import Button from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";

export default function LoginSimuladoPage() {
    const router = useRouter();
    const { login } = useAppStore();

    const handleLogin = (role: "admin" | "productora") => {
        const user = USERS.find((u) => u.role === role);
        if (user) {
            login(user);

            // Set cookie for middleware
            const cookieValue = JSON.stringify({
                state: { currentUser: user },
                version: 0
            });
            document.cookie = `yo-te-invito-storage=${encodeURIComponent(cookieValue)}; path=/; max-age=86400`;

            const redirectUrl = role === "admin" ? "/admin" : "/productora";
            router.push(redirectUrl);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-secondary-50 to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
            <Card className="w-full max-w-md animate-scale-in">
                <CardHeader className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl shadow-lg" />
                    </div>
                    <CardTitle className="text-3xl">Yo Te Invito</CardTitle>
                    <CardDescription className="text-base mt-2">
                        Selecciona un rol para acceder a la plataforma
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button
                        variant="primary"
                        size="lg"
                        className="w-full"
                        onClick={() => handleLogin("admin")}
                    >
                        <div className="flex items-center justify-center space-x-2">
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            <span>Entrar como Admin</span>
                        </div>
                    </Button>

                    <Button
                        variant="secondary"
                        size="lg"
                        className="w-full"
                        onClick={() => handleLogin("productora")}
                    >
                        <div className="flex items-center justify-center space-x-2">
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>Entrar como Productora</span>
                        </div>
                    </Button>

                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                            Modo simulado - Sin autenticación real
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

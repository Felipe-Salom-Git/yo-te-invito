import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Get user from cookie or localStorage (simulated via header)
    const userCookie = request.cookies.get("yo-te-invito-storage");

    // Parse user data
    let currentUser = null;
    if (userCookie) {
        try {
            const decoded = decodeURIComponent(userCookie.value);
            const storage = JSON.parse(decoded);
            currentUser = storage.state?.currentUser;
        } catch (e) {
            // Invalid cookie
        }
    }

    // Public routes - Always allow access to login simulado to allow role switching
    if (pathname === "/login-simulado") {
        return NextResponse.next();
    }

    // Protected routes
    if (pathname.startsWith("/admin") || pathname.startsWith("/productora")) {
        // Not logged in
        if (!currentUser) {
            return NextResponse.redirect(new URL("/login-simulado", request.url));
        }

        // Check role permissions
        if (pathname.startsWith("/admin") && currentUser.role !== "admin") {
            return NextResponse.redirect(new URL("/productora", request.url));
        }

        if (pathname.startsWith("/productora") && currentUser.role !== "productora") {
            return NextResponse.redirect(new URL("/admin", request.url));
        }

        return NextResponse.next();
    }

    // Root redirect - ALLOW public access now
    if (pathname === "/") {
        return NextResponse.next();
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/", "/admin/:path*", "/productora/:path*", "/login-simulado"],
};

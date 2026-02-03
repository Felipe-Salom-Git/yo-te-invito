/**
 * API Client - Fetch wrapper for backend communication
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
    meta?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
    };
}

class ApiClient {
    private baseURL: string;

    constructor(baseURL: string) {
        this.baseURL = baseURL;
    }

    /**
     * Get auth token from localStorage
     */
    private getToken(): string | null {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem('token');
    }

    /**
     * Set auth token to localStorage
     */
    public setToken(token: string) {
        if (typeof window === 'undefined') return;
        localStorage.setItem('token', token);
    }

    /**
     * Remove auth token from localStorage
     */
    public removeToken() {
        if (typeof window === 'undefined') return;
        localStorage.removeItem('token');
    }

    /**
     * Base fetch wrapper
     */
    private async request<T = any>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> {
        const token = this.getToken();

        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                ...options,
                headers,
            });

            // Check if response is JSON
            const contentType = response.headers.get('content-type');
            const isJson = contentType && contentType.includes('application/json');

            let data: any;
            
            if (isJson) {
                try {
                    data = await response.json();
                } catch (jsonError) {
                    console.error('Failed to parse JSON:', jsonError);
                    return {
                        success: false,
                        error: 'Invalid JSON response from server',
                    };
                }
            } else {
                // Non-JSON response (HTML error page, plain text, etc.)
                const text = await response.text();
                console.warn('Non-JSON response:', text.substring(0, 200));
                return {
                    success: false,
                    error: response.ok
                        ? 'Unexpected response format'
                        : `Server error: ${response.status} ${response.statusText}`,
                };
            }

            if (!response.ok) {
                return {
                    success: false,
                    error: data.error || data.message || 'Something went wrong',
                };
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Network error',
            };
        }
    }

    /**
     * GET request
     */
    async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, { method: 'GET' });
    }

    /**
     * POST request
     */
    async post<T = any>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, {
            method: 'POST',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    /**
     * PUT request
     */
    async put<T = any>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, {
            method: 'PUT',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    /**
     * DELETE request
     */
    async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, { method: 'DELETE' });
    }
}

// Export singleton instance
export const api = new ApiClient(API_URL);

// Export API_URL for reference
export { API_URL };

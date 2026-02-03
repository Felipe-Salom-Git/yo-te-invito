import { Response } from 'express';

/**
 * Standardized API response formats
 */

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

/**
 * Send success response
 */
export const sendSuccess = <T>(
    res: Response,
    data: T,
    message?: string,
    statusCode: number = 200
): Response => {
    const response: ApiResponse<T> = {
        success: true,
        data,
        ...(message && { message }),
    };

    return res.status(statusCode).json(response);
};

/**
 * Send paginated response
 */
export const sendPaginated = <T>(
    res: Response,
    data: T[],
    page: number,
    limit: number,
    total: number,
    message?: string
): Response => {
    const totalPages = Math.ceil(total / limit);

    const response: ApiResponse<T[]> = {
        success: true,
        data,
        ...(message && { message }),
        meta: {
            page,
            limit,
            total,
            totalPages,
        },
    };

    return res.status(200).json(response);
};

/**
 * Send error response
 */
export const sendError = (
    res: Response,
    error: string,
    statusCode: number = 500
): Response => {
    const response: ApiResponse = {
        success: false,
        error,
    };

    return res.status(statusCode).json(response);
};

/**
 * Send created response
 */
export const sendCreated = <T>(
    res: Response,
    data: T,
    message: string = 'Resource created successfully'
): Response => {
    return sendSuccess(res, data, message, 201);
};

/**
 * Send no content response
 */
export const sendNoContent = (res: Response): Response => {
    return res.status(204).send();
};

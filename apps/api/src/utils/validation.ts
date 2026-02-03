import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../lib/errors';

/**
 * Middleware to validate request data against a Zod schema
 * 
 * @param schema - Zod schema to validate against
 * @param source - Which part of the request to validate ('body', 'query', 'params')
 */
export const validate = (
    schema: z.ZodSchema,
    source: 'body' | 'query' | 'params' = 'body'
) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = req[source];
            const validated = schema.parse(data);
            req[source] = validated;
            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                const messages = error.errors.map((err) => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));
                
                throw new AppError(
                    `Validation failed: ${JSON.stringify(messages)}`,
                    400
                );
            }
            next(error);
        }
    };
};

/**
 * Common validation schemas
 */
export const commonSchemas = {
    uuid: z.string().uuid('Invalid UUID format'),
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number'),
    date: z.string().datetime('Invalid date format'),
    pagination: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().positive().max(100).default(10),
    }),
};

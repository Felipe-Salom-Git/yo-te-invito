import { PrismaClient } from '@prisma/client';
import { prisma } from '../lib/prisma';

/**
 * Base Repository class with common CRUD operations
 * Extend this class for specific entity repositories
 */
export abstract class BaseRepository<T> {
    protected prisma: PrismaClient;
    protected model: any;

    constructor(modelName: string) {
        this.prisma = prisma;
        this.model = (prisma as any)[modelName];
    }

    /**
     * Find a single record by ID
     */
    async findById(id: string): Promise<T | null> {
        return this.model.findUnique({
            where: { id },
        });
    }

    /**
     * Find all records with optional filters
     */
    async findMany(where?: any, options?: any): Promise<T[]> {
        return this.model.findMany({
            where,
            ...options,
        });
    }

    /**
     * Find a single record by conditions
     */
    async findOne(where: any): Promise<T | null> {
        return this.model.findFirst({
            where,
        });
    }

    /**
     * Create a new record
     */
    async create(data: any): Promise<T> {
        return this.model.create({
            data,
        });
    }

    /**
     * Update a record by ID
     */
    async update(id: string, data: any): Promise<T> {
        return this.model.update({
            where: { id },
            data,
        });
    }

    /**
     * Delete a record by ID
     */
    async delete(id: string): Promise<T> {
        return this.model.delete({
            where: { id },
        });
    }

    /**
     * Count records with optional filters
     */
    async count(where?: any): Promise<number> {
        return this.model.count({
            where,
        });
    }

    /**
     * Check if a record exists
     */
    async exists(where: any): Promise<boolean> {
        const count = await this.model.count({
            where,
            take: 1,
        });
        return count > 0;
    }
}

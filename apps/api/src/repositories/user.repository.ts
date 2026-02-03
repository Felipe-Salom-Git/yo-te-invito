import { User } from '@prisma/client';
import { BaseRepository } from './base.repository';

/**
 * User Repository
 * Handles database operations for User entity
 */
export class UserRepository extends BaseRepository<User> {
    constructor() {
        super('user');
    }

    /**
     * Find user by email
     */
    async findByEmail(email: string): Promise<User | null> {
        return this.model.findUnique({
            where: { email },
        });
    }

    /**
     * Find user with their events
     */
    async findByIdWithEvents(id: string) {
        return this.model.findUnique({
            where: { id },
            include: {
                events: true,
            },
        });
    }

    /**
     * Update user's last login
     */
    async updateLastLogin(id: string): Promise<User> {
        return this.model.update({
            where: { id },
            data: {
                lastLogin: new Date(),
            },
        });
    }
}

// Export singleton instance
export const userRepository = new UserRepository();

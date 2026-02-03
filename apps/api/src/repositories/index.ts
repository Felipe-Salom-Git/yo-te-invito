/**
 * Repository Layer
 * Centralized export for all repositories
 * 
 * Repositories handle direct database access and queries
 * They abstract Prisma operations and provide a clean interface
 * for the service layer
 */

export * from './base.repository';
export * from './user.repository';

// Add more repositories as needed:
// export * from './event.repository';
// export * from './ticket.repository';
// export * from './purchase.repository';

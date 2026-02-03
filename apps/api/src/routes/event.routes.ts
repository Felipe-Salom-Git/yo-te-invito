import { Router } from 'express';
import { UserRole } from '@prisma/client';
import * as eventController from '../controllers/event.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../utils/validation';
import { createEventSchema } from '../utils/validation-schemas';

const router = Router();

/**
 * Public routes (no authentication required)
 */

// GET /events/public - Get all public events
router.get('/public', eventController.getPublicEvents);

// GET /events/:id/public - Get single public event
router.get('/:id/public', eventController.getPublicEventById);

/**
 * Protected routes (authentication required)
 */

// GET /events - Get events by role
router.get('/', authenticate, eventController.getEvents);

// POST /events - Create event (PRODUCTORA or ADMIN)
router.post(
    '/',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.PRODUCTORA),
    validate(createEventSchema),
    eventController.createEvent
);

// POST /events/:id/approve - Approve event (ADMIN only)
router.post('/:id/approve', authenticate, authorize(UserRole.ADMIN), eventController.approveEvent);

// POST /events/:id/pause - Pause event (ADMIN only)
router.post('/:id/pause', authenticate, authorize(UserRole.ADMIN), eventController.pauseEvent);

// POST /events/:id/cancel - Cancel event (ADMIN only)
router.post('/:id/cancel', authenticate, authorize(UserRole.ADMIN), eventController.cancelEvent);

export default router;

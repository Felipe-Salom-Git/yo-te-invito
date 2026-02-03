import { Router } from 'express';
import * as exampleController from '../controllers/example.controller';
// import { validate } from '../utils/validation';
// import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * Example Routes
 * Demonstrates route structure and middleware usage
 */

// Public routes
router.get('/', exampleController.list);
router.get('/:id', exampleController.getById);

// Protected routes (uncomment when ready)
// router.post('/', authenticate, validate(createSchema), exampleController.create);
// router.put('/:id', authenticate, validate(updateSchema), exampleController.update);
// router.delete('/:id', authenticate, exampleController.remove);

// For now, without authentication
router.post('/', exampleController.create);
router.put('/:id', exampleController.update);
router.delete('/:id', exampleController.remove);

export default router;

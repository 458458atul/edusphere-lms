import { Router } from 'express';
import { CourseController } from './course.controller';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

// Public route (sab dekh sakte hain)
router.get('/', CourseController.getAll);

// Protected routes
router.use(authenticate);

// Route for Instructor's own courses (Ye /:id se PEHLE hona chahiye)
router.get('/my', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), CourseController.getMy);

// Baaki routes
router.get('/:id', CourseController.getById);
router.post('/', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), CourseController.create);
router.patch('/:id', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), CourseController.update);
router.delete('/:id', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), CourseController.delete);

export default router;
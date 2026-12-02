import { Router } from 'express';
import { CourseController } from './course.controller';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

// Public (koi bhi dekh sakta hai)
router.get('/', CourseController.getAll);
router.get('/:id', CourseController.getById);

// Protected (sirf ADMIN/INSTRUCTOR/AUTHOR)
router.use(authenticate);

router.post(
  '/',
  requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'),
  CourseController.create
);

router.patch(
  '/:id',
  requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'),
  CourseController.update
);

router.delete(
  '/:id',
  requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'),
  CourseController.delete
);

export default router;
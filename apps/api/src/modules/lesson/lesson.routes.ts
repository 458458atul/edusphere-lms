import { Router } from 'express';
import { LessonController } from './lesson.controller';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.post('/', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), LessonController.create);

export default router;
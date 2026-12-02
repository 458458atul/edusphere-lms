import { Router } from 'express';
import { ProgressController } from './progress.controller';
import { authenticate } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/lesson/:lessonId/complete', ProgressController.completeLesson);
router.get('/course/:courseId', ProgressController.getMyProgress);

export default router;
import { Router } from 'express';
import { AssessmentController } from './assessment.controller';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), AssessmentController.create);
// YE NAYA ROUTE HAI
router.post('/create-with-questions', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), AssessmentController.createWithQuestions); 
router.post('/:id/questions', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), AssessmentController.addQuestions);
router.get('/lesson/:lessonId', AssessmentController.getByLesson);

router.post('/:id/attempts', AssessmentController.startAttempt);
router.post('/attempts/:attemptId/submit', AssessmentController.submitAttempt);

export default router;
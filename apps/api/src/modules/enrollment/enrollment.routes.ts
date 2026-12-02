import { Router } from 'express';
import { EnrollmentController } from './enrollment.controller';
import { authenticate } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/my', EnrollmentController.getMyEnrollments);
router.post('/:courseId', EnrollmentController.enroll);

export default router;
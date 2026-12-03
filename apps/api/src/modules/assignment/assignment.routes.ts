import { Router } from 'express';
import { AssignmentController } from './assignment.controller';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.post('/', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), AssignmentController.create);
router.post('/:id/submit', AssignmentController.submit);
router.get('/:id/submissions', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), AssignmentController.getSubmissions);

export default router;
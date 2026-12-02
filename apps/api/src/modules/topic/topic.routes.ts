import { Router } from 'express';
import { TopicController } from './topic.controller';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.post('/', requireRole('ADMIN', 'INSTRUCTOR', 'AUTHOR'), TopicController.create);

export default router;
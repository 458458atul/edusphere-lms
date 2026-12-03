import { Router } from 'express';
import { CertificateController } from './certificate.controller';
import { authenticate } from '../../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.post('/:courseId', CertificateController.generate);
router.get('/my', CertificateController.getMy);
export default router;
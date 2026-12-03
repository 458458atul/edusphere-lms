import { Response } from 'express';
import { CertificateService } from './certificate.service';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class CertificateController {
  static async generate(req: AuthRequest, res: Response) {
    try {
      const courseId = req.params.courseId as string;
      const cert = await CertificateService.generateCertificate(req.user!.userId, courseId);
      res.status(201).json({ status: 'success', data: cert });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getMy(req: AuthRequest, res: Response) {
    try {
      const certs = await CertificateService.getMyCertificates(req.user!.userId);
      res.status(200).json({ status: 'success', data: certs });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
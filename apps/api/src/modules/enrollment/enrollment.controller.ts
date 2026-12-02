import { Response } from 'express';
import { EnrollmentService } from './enrollment.service';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class EnrollmentController {
  static async enroll(req: AuthRequest, res: Response) {
    try {
      const courseId = req.params.courseId as string;
      const enrollment = await EnrollmentService.enroll(req.user!.userId, courseId);
      res.status(201).json({ status: 'success', message: 'Enrolled successfully', data: enrollment });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getMyEnrollments(req: AuthRequest, res: Response) {
    try {
      const enrollments = await EnrollmentService.getMyEnrollments(req.user!.userId);
      res.status(200).json({ status: 'success', results: enrollments.length, data: enrollments });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
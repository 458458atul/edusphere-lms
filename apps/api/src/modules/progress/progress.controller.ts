import { Response } from 'express';
import { ProgressService } from './progress.service';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class ProgressController {
  static async completeLesson(req: AuthRequest, res: Response) {
    try {
      const lessonId = req.params.lessonId as string;
      const progress = await ProgressService.completeLesson(req.user!.userId, lessonId);
      res.status(200).json({ status: 'success', message: 'Lesson marked as completed', data: progress });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getMyProgress(req: AuthRequest, res: Response) {
    try {
      const courseId = req.params.courseId as string;
      const progress = await ProgressService.getMyProgress(req.user!.userId, courseId);
      res.status(200).json({ status: 'success', data: progress });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
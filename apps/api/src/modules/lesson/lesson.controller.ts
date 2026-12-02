import { Response } from 'express';
import { LessonService } from './lesson.service';
import { createLessonSchema } from './lesson.schema';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class LessonController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const validatedData = createLessonSchema.parse(req.body);
      const lesson = await LessonService.createLesson(validatedData, req.user!.userId, req.user!.role);

      res.status(201).json({ status: 'success', data: lesson });
    } catch (error: any) {
      if (error.name === 'ZodError') return res.status(400).json({ error: error.errors[0].message });
      res.status(400).json({ error: error.message });
    }
  }
}
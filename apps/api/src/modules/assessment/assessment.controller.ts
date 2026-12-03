import { Response } from 'express';
import { AssessmentService } from './assessment.service';
import { createAssessmentSchema, createQuestionSchema, submitAttemptSchema } from './assessment.schema';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class AssessmentController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const validatedData = createAssessmentSchema.parse(req.body);
      const assessment = await AssessmentService.createAssessment(validatedData, req.user!.userId, req.user!.role);
      res.status(201).json({ status: 'success', data: assessment });
    } catch (error: any) {
      if (error.name === 'ZodError') return res.status(400).json({ error: error.errors[0].message });
      res.status(400).json({ error: error.message });
    }
  }

  static async createWithQuestions(req: AuthRequest, res: Response) {
    try {
      const { lessonId, title, passingScore, questions } = req.body;
      
      if (!lessonId || !title || !questions || questions.length === 0) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const assessment = await AssessmentService.createAssessment(
        { lessonId, title, passingScore: passingScore || 70, attemptLimit: 3 },
        req.user!.userId,
        req.user!.role
      );

      const result = await AssessmentService.addQuestions(
        assessment.id,
        questions,
        req.user!.userId,
        req.user!.role
      );

      res.status(201).json({ 
        status: 'success', 
        message: 'Assessment created and published successfully',
        data: { assessmentId: assessment.id, ...result } 
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async addQuestions(req: AuthRequest, res: Response) {
    try {
      const assessmentId = req.params.id as string;
      const questions = req.body.questions;
      if (!Array.isArray(questions)) throw new Error('Questions must be an array');
      
      for (const q of questions) createQuestionSchema.parse(q);

      const result = await AssessmentService.addQuestions(assessmentId, questions, req.user!.userId, req.user!.role);
      res.status(200).json({ status: 'success', data: result });
    } catch (error: any) {
      if (error.name === 'ZodError') return res.status(400).json({ error: error.errors[0].message });
      res.status(400).json({ error: error.message });
    }
  }

  static async getByLesson(req: AuthRequest, res: Response) {
    try {
      const lessonId = req.params.lessonId as string;
      const assessment = await AssessmentService.getAssessment(lessonId);
      if (!assessment) return res.status(404).json({ error: 'Assessment not found' });
      res.status(200).json({ status: 'success', data: assessment });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async startAttempt(req: AuthRequest, res: Response) {
    try {
      const assessmentId = req.params.id as string;
      const attempt = await AssessmentService.startAttempt(assessmentId, req.user!.userId);
      res.status(201).json({ status: 'success', message: 'Attempt started', data: attempt });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async submitAttempt(req: AuthRequest, res: Response) {
    try {
      const attemptId = req.params.attemptId as string;
      const validatedData = submitAttemptSchema.parse(req.body);
      const result = await AssessmentService.submitAttempt(attemptId, req.user!.userId, validatedData.answers);
      res.status(200).json({ status: 'success', message: 'Attempt submitted', data: result });
    } catch (error: any) {
      if (error.name === 'ZodError') return res.status(400).json({ error: error.errors[0].message });
      res.status(400).json({ error: error.message });
    }
  }
}
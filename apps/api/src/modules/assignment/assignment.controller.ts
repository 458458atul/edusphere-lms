import { Response } from 'express';
import { AssignmentService } from './assignment.service';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class AssignmentController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const { lessonId, title } = req.body;
      const assignment = await AssignmentService.createAssignment(lessonId, title, req.user!.userId, req.user!.role);
      res.status(201).json({ status: 'success', data: assignment });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async submit(req: AuthRequest, res: Response) {
    try {
      const assignmentId = req.params.id as string;
      const { fileUrl } = req.body; // Frontend se link aayega
      const submission = await AssignmentService.submitAssignment(assignmentId, req.user!.userId, fileUrl);
      res.status(201).json({ status: 'success', data: submission });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getSubmissions(req: AuthRequest, res: Response) {
    try {
      const assignmentId = req.params.id as string;
      const submissions = await AssignmentService.getSubmissions(assignmentId, req.user!.userId, req.user!.role);
      res.status(200).json({ status: 'success', data: submissions });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
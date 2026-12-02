import { Response } from 'express';
import { TopicService } from './topic.service';
import { createTopicSchema } from './topic.schema';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class TopicController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const validatedData = createTopicSchema.parse(req.body);
      const topic = await TopicService.createTopic(validatedData, req.user!.userId, req.user!.role);

      res.status(201).json({ status: 'success', data: topic });
    } catch (error: any) {
      if (error.name === 'ZodError') return res.status(400).json({ error: error.errors[0].message });
      res.status(400).json({ error: error.message });
    }
  }
}
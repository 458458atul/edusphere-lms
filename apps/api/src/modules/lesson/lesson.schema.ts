import { z } from 'zod';

export const createLessonSchema = z.object({
  topicId: z.string().uuid('Invalid topic ID'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  contentUrl: z.string().url('Invalid URL').optional(),
  order: z.number().int().min(1, 'Order must be a positive integer'),
});
import { z } from 'zod';

export const createTopicSchema = z.object({
  courseId: z.string().uuid('Invalid course ID'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  order: z.number().int().min(1, 'Order must be a positive integer'),
});
import { z } from 'zod';

export const createAssessmentSchema = z.object({
  lessonId: z.string().uuid('Invalid lesson ID'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  passingScore: z.number().int().min(0).max(100).default(70),
  attemptLimit: z.number().int().min(1).default(3),
});

export const createQuestionSchema = z.object({
  type: z.enum(['MCQ']),
  prompt: z.string().min(3, 'Prompt is required'),
  optionsJson: z.array(z.string()).min(2, 'At least 2 options required'),
  correctAnswerJson: z.object({ correctIndex: z.number().int().min(0) }),
});

export const submitAttemptSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().uuid(),
      selectedIndex: z.number().int().min(0),
    })
  ).min(1, 'At least one answer required'),
});
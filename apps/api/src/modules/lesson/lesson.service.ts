import { prisma } from '../../config/prisma';

export class LessonService {
  static async createLesson(data: { topicId: string; title: string; contentUrl?: string; order: number }, userId: string, role: string) {
    const topic = await prisma.topic.findUnique({
      where: { id: data.topicId },
      include: { course: true },
    });
    
    if (!topic) throw new Error('Topic not found');
    if (topic.course.authorId !== userId && role !== 'ADMIN') {
      throw new Error('You are not authorized to add lessons to this topic');
    }

    return await prisma.lesson.create({
      data,
    });
  }
}
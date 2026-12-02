import { prisma } from '../../config/prisma';

export class TopicService {
  static async createTopic(data: { courseId: string; title: string; order: number }, userId: string, role: string) {
    const course = await prisma.course.findUnique({ where: { id: data.courseId } });
    
    if (!course) throw new Error('Course not found');
    if (course.authorId !== userId && role !== 'ADMIN') {
      throw new Error('You are not authorized to add topics to this course');
    }

    return await prisma.topic.create({
      data,
    });
  }
}
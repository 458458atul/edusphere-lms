import { prisma } from '../../config/prisma';

export class AssignmentService {
  static async createAssignment(lessonId: string, title: string, userId: string, role: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { topic: { include: { course: true } } },
    });
    if (!lesson) throw new Error('Lesson not found');
    if (lesson.topic.course.authorId !== userId && role !== 'ADMIN') {
      throw new Error('Not authorized');
    }

    return await prisma.assignment.create({
      data: { lessonId, title, dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }, // 7 days due
    });
  }

  static async submitAssignment(assignmentId: string, userId: string, fileUrl: string) {
    const existing = await prisma.submission.findFirst({
      where: { assignmentId, userId },
    });
    if (existing) throw new Error('Already submitted');

    return await prisma.submission.create({
      data: { assignmentId, userId, fileUrl, status: 'SUBMITTED' },
    });
  }

  static async getSubmissions(assignmentId: string, userId: string, role: string) {
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: { lesson: { include: { topic: { include: { course: true } } } } },
    });
    if (!assignment) throw new Error('Assignment not found');
    if (assignment.lesson.topic.course.authorId !== userId && role !== 'ADMIN') {
      throw new Error('Not authorized to view these submissions');
    }

    return await prisma.submission.findMany({
      where: { assignmentId },
      include: { user: { select: { fullName: true, email: true } } },
    });
  }
}
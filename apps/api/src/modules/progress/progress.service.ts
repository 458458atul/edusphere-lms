import { prisma } from '../../config/prisma';

export class ProgressService {
  static async completeLesson(userId: string, lessonId: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { topic: { include: { course: true } } },
    });
    if (!lesson) throw new Error('Lesson not found');

    // Check agar user enroll hai
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: lesson.topic.courseId } },
    });
    if (!enrollment) throw new Error('You must enroll in the course first');

    // Progress create ya update karo
    const progress = await prisma.progress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: { status: 'COMPLETED', completedAt: new Date() },
      create: { userId, lessonId, status: 'COMPLETED', completedAt: new Date() },
    });

    return progress;
  }

  static async getMyProgress(userId: string, courseId: string) {
    const totalLessons = await prisma.lesson.count({
      where: { topic: { courseId } },
    });

    const completedLessons = await prisma.progress.count({
      where: {
        userId,
        status: 'COMPLETED',
        lesson: { topic: { courseId } },
      },
    });

    const percentage = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

    return {
      courseId,
      totalLessons,
      completedLessons,
      percentage,
    };
  }
}
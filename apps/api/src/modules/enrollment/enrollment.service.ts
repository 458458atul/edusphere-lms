import { prisma } from '../../config/prisma';

export class EnrollmentService {
  static async enroll(userId: string, courseId: string) {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new Error('Course not found');
    if (course.status !== 'PUBLISHED') throw new Error('Course is not published yet');

    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (existing) throw new Error('You are already enrolled in this course');

    return await prisma.enrollment.create({
      data: { userId, courseId, status: 'ACTIVE' },
      include: { course: { select: { title: true } } },
    });
  }

  static async getMyEnrollments(userId: string) {
    return await prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            _count: { select: { topics: true } },
          },
        },
      },
      orderBy: { enrolledAt: 'desc' },
    });
  }

  static async getEnrollmentDetails(userId: string, courseId: string) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      include: { course: true },
    });
    if (!enrollment) throw new Error('Enrollment not found');
    return enrollment;
  }
}
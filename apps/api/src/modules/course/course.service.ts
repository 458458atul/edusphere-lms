import { prisma } from '../../config/prisma';
import { CourseStatus } from '@prisma/client';

export class CourseService {
  static async createCourse(authorId: string, data: { title: string; description?: string }) {
    const course = await prisma.course.create({
      data: {
        title: data.title,
        description: data.description,
        authorId,
        status: CourseStatus.DRAFT,
      },
      include: {
        author: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });
    return course;
  }

  static async getAllCourses() {
    const courses = await prisma.course.findMany({
      where: { status: CourseStatus.PUBLISHED },
      include: {
        author: {
          select: { id: true, fullName: true },
        },
        _count: {
          select: { topics: true, enrollments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return courses;
  }

  static async getMyCourses(authorId: string) {
    return await prisma.course.findMany({
      where: { authorId },
      include: {
        author: { select: { id: true, fullName: true } },
        _count: { select: { topics: true, enrollments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getCourseById(courseId: string) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        author: {
          select: { id: true, fullName: true, email: true },
        },
        topics: {
          include: {
            lessons: true,
          },
          orderBy: { order: 'asc' },
        },
      },
    });
    return course;
  }

  static async updateCourse(courseId: string, authorId: string, userRole: string, data: any) {
    const course = await prisma.course.findUnique({ where: { id: courseId } });

    if (!course) {
      throw new Error('Course not found');
    }

    // Sirf author ya ADMIN hi update kar sakta hai
    if (course.authorId !== authorId && userRole !== 'ADMIN') {
      throw new Error('You are not authorized to update this course');
    }

    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data,
    });

    return updatedCourse;
  }

  static async deleteCourse(courseId: string, authorId: string, userRole: string) {
    const course = await prisma.course.findUnique({ where: { id: courseId } });

    if (!course) {
      throw new Error('Course not found');
    }

    // Sirf author ya ADMIN hi delete kar sakta hai
    if (course.authorId !== authorId && userRole !== 'ADMIN') {
      throw new Error('You are not authorized to delete this course');
    }

    await prisma.course.delete({ where: { id: courseId } });
    return { message: 'Course deleted successfully' };
  }
}
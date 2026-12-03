import { prisma } from '../../config/prisma';

export class CertificateService {
  static async generateCertificate(userId: string, courseId: string) {
    // Check karo course complete hua ya nahi
    const totalLessons = await prisma.lesson.count({
      where: { topic: { courseId } },
    });
    const completedLessons = await prisma.progress.count({
      where: { userId, status: 'COMPLETED', lesson: { topic: { courseId } } },
    });

    if (completedLessons < totalLessons || totalLessons === 0) {
      throw new Error('Course not completed yet. Complete all lessons first.');
    }

    // Check karo certificate pehle se hai toh nahi
    const existing = await prisma.certificate.findFirst({
      where: { userId, courseId },
    });
    if (existing) return existing;

    // Naya certificate banao
    const certificateNumber = `CERT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    return await prisma.certificate.create({
      data: {
        userId,
        courseId,
        certificateNumber,
        issuedAt: new Date(),
      },
      include: { 
        course: { select: { title: true } }, 
        user: { select: { fullName: true } } 
      }
    });
  }

  static async getMyCertificates(userId: string) {
    return await prisma.certificate.findMany({
      where: { userId },
      include: { 
        course: { select: { title: true } },
        user: { select: { fullName: true } }
      },
    });
  }
}
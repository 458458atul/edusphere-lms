import { prisma } from '../../config/prisma';

export class AssessmentService {
  static async createAssessment(data: { lessonId: string; title: string; passingScore: number; attemptLimit: number }, userId: string, role: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: data.lessonId },
      include: { topic: { include: { course: true } } },
    });
    if (!lesson) throw new Error('Lesson not found');

    if (lesson.topic.course.authorId !== userId && role !== 'ADMIN') {
      throw new Error('You are not authorized to create assessment for this lesson');
    }

    return await prisma.assessment.create({
      data: {
        lessonId: data.lessonId,
        title: data.title,
        passingScore: data.passingScore,
        attemptLimit: data.attemptLimit,
        status: 'DRAFT',
      },
    });
  }

  static async addQuestions(assessmentId: string, questions: any[], userId: string, role: string) {
    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: { lesson: { include: { topic: { include: { course: true } } } } },
    });
    if (!assessment) throw new Error('Assessment not found');

    if (assessment.lesson.topic.course.authorId !== userId && role !== 'ADMIN') {
      throw new Error('You are not authorized to add questions');
    }

    // Create new version
    const latestVersion = await prisma.assessmentVersion.findFirst({
      where: { assessmentId },
      orderBy: { version: 'desc' },
    });
    const nextVersion = latestVersion ? latestVersion.version + 1 : 1;

    const version = await prisma.assessmentVersion.create({
      data: {
        assessmentId,
        version: nextVersion,
        publishedAt: new Date(),
      },
    });

    // Add questions
    for (const q of questions) {
      await prisma.question.create({
        data: {
          assessmentVersionId: version.id,
          type: q.type,
          prompt: q.prompt,
          optionsJson: q.optionsJson,
          correctAnswerJson: q.correctAnswerJson,
        },
      });
    }

    // Publish assessment
    await prisma.assessment.update({
      where: { id: assessmentId },
      data: { status: 'PUBLISHED' },
    });

    return { message: 'Questions added and assessment published', versionId: version.id };
  }

  static async getAssessment(lessonId: string) {
    const assessment = await prisma.assessment.findUnique({
      where: { lessonId },
      include: {
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
          include: {
            questions: {
              select: {
                id: true,
                type: true,
                prompt: true,
                optionsJson: true,
                // correctAnswerJson hide from learner
              },
            },
          },
        },
      },
    });
    return assessment;
  }

  static async startAttempt(assessmentId: string, userId: string) {
    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: { versions: { orderBy: { version: 'desc' }, take: 1 } },
    });
    if (!assessment || assessment.status !== 'PUBLISHED') throw new Error('Assessment not available');

    const version = assessment.versions[0];
    if (!version) throw new Error('No published version');

    // Check attempt limit
    const attemptsCount = await prisma.attempt.count({
      where: { userId, assessmentVersionId: version.id },
    });
    if (attemptsCount >= assessment.attemptLimit) {
      throw new Error(`You have reached the maximum attempt limit (${assessment.attemptLimit})`);
    }

    // Check if user is enrolled
    const lesson = await prisma.lesson.findUnique({
      where: { id: assessment.lessonId },
      include: { topic: true },
    });
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: lesson!.topic.courseId } },
    });
    if (!enrollment) throw new Error('You must enroll in the course first');

    return await prisma.attempt.create({
      data: {
        userId,
        assessmentVersionId: version.id,
        status: 'IN_PROGRESS',
      },
    });
  }

  static async submitAttempt(attemptId: string, userId: string, answers: any[]) {
    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        assessmentVersion: {
          include: {
            questions: true,
            assessment: true,
          },
        },
      },
    });
    if (!attempt) throw new Error('Attempt not found');
    if (attempt.userId !== userId) throw new Error('Unauthorized');
    if (attempt.status !== 'IN_PROGRESS') throw new Error('Attempt already submitted');

    // Calculate score
    let correctCount = 0;
    const answerRecords = [];

    for (const ans of answers) {
      const question = attempt.assessmentVersion.questions.find((q: any) => q.id === ans.questionId);
      if (!question) continue;

      const correctAnswer = question.correctAnswerJson as { correctIndex: number };
      const isCorrect = ans.selectedIndex === correctAnswer.correctIndex;
      if (isCorrect) correctCount++;

      answerRecords.push({
        attemptId: attempt.id,
        questionId: ans.questionId,
        answerJson: { selectedIndex: ans.selectedIndex },
        isCorrect,
      });
    }

    const totalQuestions = attempt.assessmentVersion.questions.length;
    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);

    // Save answers
    await prisma.attemptAnswer.createMany({ data: answerRecords });

    // Update attempt
    const updatedAttempt = await prisma.attempt.update({
      where: { id: attempt.id },
      data: {
        status: 'GRADED',
        submittedAt: new Date(),
        score: scorePercentage,
      },
    });

    return {
      attemptId: updatedAttempt.id,
      score: scorePercentage,
      correctCount,
      totalQuestions,
      passed: scorePercentage >= attempt.assessmentVersion.assessment.passingScore,
    };
  }
}
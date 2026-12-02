import { Response } from 'express';
import { CourseService } from './course.service';
import { createCourseSchema, updateCourseSchema } from './course.schema';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class CourseController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const validatedData = createCourseSchema.parse(req.body);
      const authorId = req.user!.userId;

      const course = await CourseService.createCourse(authorId, validatedData);

      res.status(201).json({
        status: 'success',
        message: 'Course created successfully',
        data: course,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  static async getAll(req: AuthRequest, res: Response) {
    try {
      const courses = await CourseService.getAllCourses();
      res.status(200).json({
        status: 'success',
        results: courses.length,
        data: courses,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getMy(req: AuthRequest, res: Response) {
    try {
      const courses = await CourseService.getMyCourses(req.user!.userId);
      res.status(200).json({
        status: 'success',
        results: courses.length,
        data: courses,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getById(req: AuthRequest, res: Response) {
    try {
      // Yahan 'as string' add kiya gaya hai
      const courseId = req.params.id as string; 
      const course = await CourseService.getCourseById(courseId);

      if (!course) {
        return res.status(404).json({ error: 'Course not found' });
      }

      res.status(200).json({
        status: 'success',
        data: course,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const validatedData = updateCourseSchema.parse(req.body);
      // Yahan 'as string' add kiya gaya hai
      const courseId = req.params.id as string;

      const updatedCourse = await CourseService.updateCourse(
        courseId,
        req.user!.userId,
        req.user!.role,
        validatedData
      );

      res.status(200).json({
        status: 'success',
        message: 'Course updated successfully',
        data: updatedCourse,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  static async delete(req: AuthRequest, res: Response) {
    try {
      // Yahan 'as string' add kiya gaya hai
      const courseId = req.params.id as string;

      const result = await CourseService.deleteCourse(
        courseId,
        req.user!.userId,
        req.user!.role
      );

      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
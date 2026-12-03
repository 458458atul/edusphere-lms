import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './modules/auth/auth.routes';
import courseRoutes from './modules/course/course.routes';
import topicRoutes from './modules/topic/topic.routes';
import lessonRoutes from './modules/lesson/lesson.routes';
import enrollmentRoutes from './modules/enrollment/enrollment.routes';
import progressRoutes from './modules/progress/progress.routes';
import assessmentRoutes from './modules/assessment/assessment.routes';

import assignmentRoutes from './modules/assignment/assignment.routes';
import certificateRoutes from './modules/certificate/certificate.routes'; // Naya import add kiya

dotenv.config();

const app = express();
const PORT = process.env.API_PORT || 4005;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', async (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
});

app.use('/api/v1/assignments', assignmentRoutes);

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/topics', topicRoutes);
app.use('/api/v1/lessons', lessonRoutes);
app.use('/api/v1/enrollments', enrollmentRoutes);
app.use('/api/v1/progress', progressRoutes);
app.use('/api/v1/assessments', assessmentRoutes);
app.use('/api/v1/certificates', certificateRoutes); // Naya route add kiya

// 404 Route
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';

interface Lesson {
  id: string;
  title: string;
  isLocked: boolean;
}

interface Topic {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface CourseDetail {
  id: string;
  title: string;
  description: string;
  author: { fullName: string };
  topics: Topic[];
}

function CourseContent() {
  const params = useParams();
  const courseId = params.id as string;

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  
  // Naya State: Progress aur Certificate ke liye
  const [progress, setProgress] = useState<any>(null);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails();
      checkEnrollment();
      fetchProgress(); // Progress check karo
    }
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/courses/${courseId}`);
      setCourse(response.data.data);
    } catch (err: any) {
      setError('Failed to load course details.');
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const res = await api.get('/enrollments/my');
      const enrolledCourses = res.data.data;
      const enrolled = enrolledCourses.some((e: any) => e.courseId === courseId);
      setIsEnrolled(enrolled);
    } catch (err) {
      console.log("Error checking enrollment", err);
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await api.get(`/progress/course/${courseId}`);
      setProgress(res.data.data);
    } catch (err) {
      console.log("Error fetching progress", err);
    }
  };

  const handleEnroll = async () => {
    try {
      setEnrolling(true);
      await api.post(`/enrollments/${courseId}`);
      setIsEnrolled(true);
      fetchProgress();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  const handleCompleteLesson = async (lessonId: string) => {
    try {
      await api.post(`/progress/lesson/${lessonId}/complete`);
      alert('Lesson marked as completed!');
      fetchProgress(); // Progress refresh karo
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to complete lesson');
    }
  };

  // Naya Function: Certificate Claim karne ke liye
  const handleClaimCertificate = async () => {
    try {
      setClaiming(true);
      await api.post(`/certificates/${courseId}`);
      alert('Certificate Generated Successfully! Go to My Certificates to view it.');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to generate certificate');
    } finally {
      setClaiming(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-black">Loading course...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!course) return null;

  // Check karo ki course 100% complete hua hai ya nahi
  const isCourseCompleted = progress && progress.totalLessons > 0 && progress.completedLessons === progress.totalLessons;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/dashboard" className="text-sm text-blue-600 hover:underline mb-4 inline-block">
          &larr; Back to Dashboard
        </Link>
        
        <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{course.title}</h1>
            <p className="text-gray-600 mb-4">{course.description || 'No description provided.'}</p>
            <p className="text-sm text-gray-500">Instructor: <span className="font-medium">{course.author.fullName}</span></p>
            
            {/* Progress Bar */}
            {isEnrolled && progress && (
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">Your Progress</span>
                  <span className="text-blue-600 font-bold">{progress.percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress.percentage}%` }}></div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex flex-col items-end space-y-2">
            {isEnrolled ? (
              <span className="bg-green-100 text-green-800 px-4 py-2 rounded-md font-medium text-sm border border-green-200">
                ✓ Enrolled
              </span>
            ) : (
              <button 
                onClick={handleEnroll}
                disabled={enrolling}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition font-medium shadow-sm disabled:opacity-50"
              >
                {enrolling ? 'Enrolling...' : 'Enroll Now'}
              </button>
            )}

            {/* Claim Certificate Button (Sirf tab dikhega jab course 100% complete ho) */}
            {isCourseCompleted && (
              <button 
                onClick={handleClaimCertificate}
                disabled={claiming}
                className="bg-yellow-500 text-white px-6 py-2 rounded-md hover:bg-yellow-600 transition font-medium shadow-sm disabled:opacity-50 mt-2"
              >
                {claiming ? 'Generating...' : '🏆 Claim Certificate'}
              </button>
            )}
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">Course Content</h2>
        
        {course.topics.length === 0 ? (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-gray-500">
            No content has been added to this course yet.
          </div>
        ) : (
          <div className="space-y-4">
            {course.topics.map((topic, index) => (
              <div key={topic.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gray-100 px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Section {index + 1}: {topic.title}
                  </h3>
                </div>
                <ul className="divide-y divide-gray-100">
                  {topic.lessons.map((lesson) => (
                    <li key={lesson.id} className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 transition">
                      <div className="flex items-center space-x-3">
                        <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                        <span className="text-gray-800 font-medium">{lesson.title}</span>
                      </div>
                      
                      {isEnrolled ? (
                        <div className="flex items-center space-x-4">
                          <Link 
                            href={`/dashboard/courses/${courseId}/assessment`} 
                            className="text-sm text-orange-600 hover:text-orange-800 font-medium underline"
                          >
                            Take Quiz
                          </Link>
                          <button 
                            onClick={() => handleCompleteLesson(lesson.id)}
                            className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100 font-medium border border-blue-200"
                          >
                            Mark Complete
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Enroll to start</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CourseDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-black">Loading...</div>}>
      <CourseContent />
    </Suspense>
  );
}
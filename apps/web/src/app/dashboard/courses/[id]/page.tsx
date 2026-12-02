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

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails();
    }
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/courses/${courseId}`);
      setCourse(response.data.data);
    } catch (err: any) {
      setError('Failed to load course details or course does not exist.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-black">Loading course...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!course) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/dashboard" className="text-sm text-blue-600 hover:underline mb-4 inline-block">
          &larr; Back to Dashboard
        </Link>
        
        <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{course.title}</h1>
          <p className="text-gray-600 mb-4">{course.description || 'No description provided.'}</p>
          <p className="text-sm text-gray-500">Instructor: <span className="font-medium">{course.author.fullName}</span></p>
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
                  {topic.lessons.length === 0 ? (
                    <li className="px-6 py-4 text-sm text-gray-500">No lessons in this section.</li>
                  ) : (
                    topic.lessons.map((lesson) => (
                      <li key={lesson.id} className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 transition">
                        <div className="flex items-center space-x-3">
                          <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                          </svg>
                          <span className="text-gray-800 font-medium">{lesson.title}</span>
                        </div>
                        <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                          Start Lesson
                        </button>
                      </li>
                    ))
                  )}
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
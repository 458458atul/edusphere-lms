'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { api } from '@/lib/api';
import Link from 'next/link';

interface Course {
  id: string;
  title: string;
  description: string;
  author: { fullName: string };
  _count: { topics: number };
}

export default function DashboardPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const token = Cookies.get('accessToken');
    const userRole = Cookies.get('userRole');
    
    if (!token) {
      router.push('/login');
      return;
    }
    
    setRole(userRole || 'LEARNER');
    fetchCourses();
  }, [router]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/courses');
      setCourses(response.data.data);
    } catch (err: any) {
      setError('Failed to load courses');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Cookies.remove('accessToken');
    Cookies.remove('refreshToken');
    Cookies.remove('userRole');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-xl font-bold text-blue-600">EduSphere</h1>
            <div className="flex items-center space-x-6">
              
              {/* MY COURSES KA LINK */}
              {(role === 'INSTRUCTOR' || role === 'ADMIN' || role === 'AUTHOR') && (
                <Link href="/dashboard/my-courses" className="text-sm font-medium text-gray-700 hover:text-blue-600">
                  My Courses
                </Link>
              )}

              {/* MY CERTIFICATES KA LINK (NAYA) */}
              <Link href="/dashboard/certificates" className="text-sm font-medium text-gray-700 hover:text-blue-600">
                My Certificates
              </Link>

              <span className="text-sm text-gray-600 capitalize">Role: {role}</span>
              <button 
                onClick={handleLogout}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Available Courses</h2>
          
          {(role === 'INSTRUCTOR' || role === 'ADMIN' || role === 'AUTHOR') && (
            <Link 
              href="/dashboard/courses/create" 
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
            >
              + Create Course
            </Link>
          )}
        </div>

        {error && <div className="bg-red-50 text-red-600 p-4 rounded mb-4">{error}</div>}

        {loading ? (
          <p className="text-gray-500">Loading courses...</p>
        ) : courses.length === 0 ? (
          <div className="bg-white p-8 text-center rounded-lg shadow-sm border border-gray-200">
            <p className="text-gray-500">No published courses available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100 flex flex-col">
                <div className="p-6 flex-grow">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {course.description || 'No description provided.'}
                  </p>
                  <div className="text-sm text-gray-500">
                    <p>Instructor: <span className="font-medium text-gray-700">{course.author.fullName}</span></p>
                    <p>Topics: {course._count.topics}</p>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
                  {/* VIEW COURSE KA LINK */}
                  <Link 
                    href={`/dashboard/courses/${course.id}`} 
                    className="block w-full text-center bg-white border border-blue-600 text-blue-600 py-2 rounded-md hover:bg-blue-50 transition font-medium text-sm"
                  >
                    View Course
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
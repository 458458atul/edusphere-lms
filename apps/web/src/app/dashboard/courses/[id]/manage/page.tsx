'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';

function ManageContent() {
  const params = useParams();
  const courseId = params.id as string;

  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Form States
  const [topicTitle, setTopicTitle] = useState('');
  const [topicOrder, setTopicOrder] = useState(1);
  
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonOrder, setLessonOrder] = useState(1);
  const [selectedTopicId, setSelectedTopicId] = useState('');

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const res = await api.get(`/courses/${courseId}`);
      setCourse(res.data.data);
      
      // Default select pehla topic
      if (res.data.data.topics.length > 0) {
        setSelectedTopicId(res.data.data.topics[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/topics', {
        courseId,
        title: topicTitle,
        order: Number(topicOrder),
      });
      alert('Topic added!');
      setTopicTitle('');
      setTopicOrder(topicOrder + 1);
      fetchCourse(); // List refresh karo
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add topic');
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopicId) return alert('Please select a topic first');
    
    try {
      await api.post('/lessons', {
        topicId: selectedTopicId,
        title: lessonTitle,
        order: Number(lessonOrder),
      });
      alert('Lesson added!');
      setLessonTitle('');
      setLessonOrder(lessonOrder + 1);
      fetchCourse(); // List refresh karo
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add lesson');
    }
  };

  if (loading) return <div className="p-8 text-center text-black">Loading...</div>;
  if (!course) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard/my-courses" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
            &larr; Back to My Courses
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Manage Content: {course.title}</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Add Topic Form */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-fit">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Topic</h2>
            <form onSubmit={handleAddTopic} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Topic Title</label>
                <input 
                  type="text" 
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                  placeholder="e.g. Introduction to JavaScript"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Order (Number)</label>
                <input 
                  type="number" 
                  value={topicOrder}
                  onChange={(e) => setTopicOrder(Number(e.target.value))}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">
                Add Topic
              </button>
            </form>
          </div>

          {/* Add Lesson Form */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-fit">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Lesson</h2>
            {course.topics.length === 0 ? (
              <p className="text-sm text-red-500">Add a topic first before adding lessons.</p>
            ) : (
              <form onSubmit={handleAddLesson} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Select Topic</label>
                  <select 
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                  >
                    {course.topics.map((t: any) => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Lesson Title</label>
                  <input 
                    type="text" 
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                    placeholder="e.g. Variables and Data Types"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Order (Number)</label>
                  <input 
                    type="number" 
                    value={lessonOrder}
                    onChange={(e) => setLessonOrder(Number(e.target.value))}
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                  />
                </div>
                <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700">
                  Add Lesson
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Current Content Display */}
        <div className="mt-12 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-100 px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Current Course Structure</h2>
          </div>
          <div className="p-6">
            {course.topics.length === 0 ? (
              <p className="text-gray-500">No content yet. Start by adding a topic above.</p>
            ) : (
              <div className="space-y-6">
                {course.topics.map((topic: any) => (
                  <div key={topic.id}>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2 border-b pb-2">📁 {topic.title}</h3>
                    <ul className="pl-6 space-y-2">
                      {topic.lessons.length === 0 ? (
                        <li className="text-sm text-gray-400 italic">No lessons yet.</li>
                      ) : (
                        topic.lessons.map((lesson: any) => (
                          <li key={lesson.id} className="text-gray-600 flex items-center space-x-2">
                            <span>📄</span> <span>{lesson.title}</span>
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

      </div>
    </div>
  );
}

export default function ManageCoursePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-black">Loading...</div>}>
      <ManageContent />
    </Suspense>
  );
}
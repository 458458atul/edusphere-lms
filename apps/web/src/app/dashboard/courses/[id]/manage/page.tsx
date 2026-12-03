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

  const [topicTitle, setTopicTitle] = useState('');
  const [topicOrder, setTopicOrder] = useState(1);
  
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonOrder, setLessonOrder] = useState(1);
  const [selectedTopicId, setSelectedTopicId] = useState('');

  // Assessment States
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [passingScore, setPassingScore] = useState(70);
  const [questions, setQuestions] = useState([{ prompt: '', options: ['', '', '', ''], correctIndex: 0 }]);

  // Assignment States (NAYA)
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentLessonId, setAssignmentLessonId] = useState('');

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const res = await api.get(`/courses/${courseId}`);
      setCourse(res.data.data);
      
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
      await api.post('/topics', { courseId, title: topicTitle, order: Number(topicOrder) });
      alert('Topic added!');
      setTopicTitle('');
      setTopicOrder(topicOrder + 1);
      fetchCourse();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add topic');
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopicId) return alert('Please select a topic first');
    try {
      await api.post('/lessons', { topicId: selectedTopicId, title: lessonTitle, order: Number(lessonOrder) });
      alert('Lesson added!');
      setLessonTitle('');
      setLessonOrder(lessonOrder + 1);
      fetchCourse();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add lesson');
    }
  };

  // --- Assessment Handling ---
  const handleQuestionChange = (index: number, field: string, value: any, optionIndex?: number) => {
    const newQuestions = [...questions];
    if (field === 'prompt') newQuestions[index].prompt = value;
    if (field === 'correctIndex') newQuestions[index].correctIndex = Number(value);
    if (field === 'option' && optionIndex !== undefined) {
      newQuestions[index].options[optionIndex] = value;
    }
    setQuestions(newQuestions);
  };

  const addMoreQuestion = () => {
    setQuestions([...questions, { prompt: '', options: ['', '', '', ''], correctIndex: 0 }]);
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLessonId) return alert('Select a lesson for this quiz');
    
    const formattedQuestions = questions.map(q => ({
      type: 'MCQ',
      prompt: q.prompt,
      optionsJson: q.options,
      correctAnswerJson: { correctIndex: q.correctIndex }
    }));

    try {
      await api.post('/assessments/create-with-questions', {
        lessonId: selectedLessonId,
        title: assessmentTitle,
        passingScore: Number(passingScore),
        questions: formattedQuestions
      });
      alert('Quiz created and published successfully!');
      setAssessmentTitle('');
      setQuestions([{ prompt: '', options: ['', '', '', ''], correctIndex: 0 }]);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create quiz');
    }
  };

  // --- Assignment Handling (NAYA) ---
  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentLessonId) return alert('Select a lesson for this assignment');
    try {
      await api.post('/assignments', { lessonId: assignmentLessonId, title: assignmentTitle });
      alert('Assignment created!');
      setAssignmentTitle('');
    } catch (err: any) { 
      alert(err.response?.data?.error || 'Failed to create assignment'); 
    }
  };

  if (loading) return <div className="p-8 text-center text-black">Loading...</div>;
  if (!course) return null;

  const allLessons = course.topics.flatMap((t: any) => t.lessons);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard/my-courses" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
            &larr; Back to My Courses
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Manage Content: {course.title}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          
          {/* Add Topic */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Topic</h2>
            <form onSubmit={handleAddTopic} className="space-y-4">
              <input type="text" placeholder="Topic Title" value={topicTitle} onChange={(e) => setTopicTitle(e.target.value)} required className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              <input type="number" placeholder="Order" value={topicOrder} onChange={(e) => setTopicOrder(Number(e.target.value))} required className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">Add Topic</button>
            </form>
          </div>

          {/* Add Lesson */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Lesson</h2>
            {course.topics.length === 0 ? <p className="text-sm text-red-500">Add a topic first.</p> : (
              <form onSubmit={handleAddLesson} className="space-y-4">
                <select value={selectedTopicId} onChange={(e) => setSelectedTopicId(e.target.value)} className="mt-1 block w-full px-3 py-2 border rounded-md text-black">
                  {course.topics.map((t: any) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
                <input type="text" placeholder="Lesson Title" value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} required className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                <input type="number" placeholder="Order" value={lessonOrder} onChange={(e) => setLessonOrder(Number(e.target.value))} required className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700">Add Lesson</button>
              </form>
            )}
          </div>
        </div>

        {/* --- ASSIGNMENT BUILDER (NAYA) --- */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Create Assignment</h2>
          {allLessons.length === 0 ? (
            <p className="text-gray-500">Add lessons first.</p>
          ) : (
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <select value={assignmentLessonId} onChange={(e) => setAssignmentLessonId(e.target.value)} required className="w-full px-3 py-2 border rounded-md text-black">
                <option value="">Select Lesson</option>
                {allLessons.map((l: any) => <option key={l.id} value={l.id}>{l.title}</option>)}
              </select>
              <input type="text" placeholder="Assignment Title (e.g. Build a Calculator)" value={assignmentTitle} onChange={(e) => setAssignmentTitle(e.target.value)} required className="w-full px-3 py-2 border rounded-md text-black" />
              <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700">Create Assignment</button>
            </form>
          )}
        </div>

        {/* --- ASSESSMENT BUILDER --- */}
        <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">Create Assessment (Quiz)</h2>
          
          {allLessons.length === 0 ? (
            <p className="text-gray-500">Add lessons first to create a quiz.</p>
          ) : (
            <form onSubmit={handleCreateAssessment} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Lesson</label>
                  <select value={selectedLessonId} onChange={(e) => setSelectedLessonId(e.target.value)} required className="w-full px-3 py-2 border rounded-md text-black">
                    <option value="">-- Choose Lesson --</option>
                    {allLessons.map((l: any) => <option key={l.id} value={l.id}>{l.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quiz Title</label>
                  <input type="text" placeholder="e.g. HTML Basics Quiz" value={assessmentTitle} onChange={(e) => setAssessmentTitle(e.target.value)} required className="w-full px-3 py-2 border rounded-md text-black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Passing Score (%)</label>
                  <input type="number" value={passingScore} onChange={(e) => setPassingScore(Number(e.target.value))} required className="w-full px-3 py-2 border rounded-md text-black" />
                </div>
              </div>

              <div className="space-y-8 mt-6">
                {questions.map((q, qIndex) => (
                  <div key={qIndex} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <label className="block font-medium text-gray-800 mb-2">Question {qIndex + 1}</label>
                    <input type="text" placeholder="Enter question here..." value={q.prompt} onChange={(e) => handleQuestionChange(qIndex, 'prompt', e.target.value)} required className="w-full px-3 py-2 border rounded-md text-black mb-4" />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {q.options.map((opt, optIndex) => (
                        <div key={optIndex} className="flex items-center space-x-2">
                          <input 
                            type="radio" 
                            name={`correct_${qIndex}`} 
                            checked={q.correctIndex === optIndex} 
                            onChange={() => handleQuestionChange(qIndex, 'correctIndex', optIndex)}
                            className="w-4 h-4 text-blue-600"
                          />
                          <input 
                            type="text" 
                            placeholder={`Option ${optIndex + 1}`} 
                            value={opt} 
                            onChange={(e) => handleQuestionChange(qIndex, 'option', e.target.value, optIndex)} 
                            required 
                            className="w-full px-3 py-2 border rounded-md text-black text-sm" 
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <button type="button" onClick={addMoreQuestion} className="text-blue-600 font-medium hover:underline">
                  + Add Another Question
                </button>
                <button type="submit" className="bg-yellow-500 text-white px-6 py-2 rounded-md hover:bg-yellow-600 font-bold shadow-sm">
                  Publish Quiz
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Current Content Display */}
        <div className="mt-12 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-100 px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Current Course Structure</h2>
          </div>
          <div className="p-6">
            {course.topics.length === 0 ? (
              <p className="text-gray-500">No content yet.</p>
            ) : (
              <div className="space-y-6">
                {course.topics.map((topic: any) => (
                  <div key={topic.id}>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2 border-b pb-2">📁 {topic.title}</h3>
                    <ul className="pl-6 space-y-2">
                      {topic.lessons.map((lesson: any) => (
                        <li key={lesson.id} className="text-gray-600 flex items-center space-x-2">
                          <span>📄</span> <span>{lesson.title}</span>
                        </li>
                      ))}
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
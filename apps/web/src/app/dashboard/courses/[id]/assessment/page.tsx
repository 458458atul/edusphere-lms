'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';

function AssessmentContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const courseId = params.id as string;
  const lessonId = searchParams.get('lessonId'); // URL se lessonId uthayega

  const [assessment, setAssessment] = useState<any>(null);
  const [attempt, setAttempt] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (lessonId) {
      fetchAssessment();
    } else {
      setError('No lesson selected for this quiz.');
      setLoading(false);
    }
  }, [lessonId]);

  const fetchAssessment = async () => {
    try {
      const res = await api.get(`/assessments/lesson/${lessonId}`);
      if (!res.data.data) {
        setError('No quiz available for this lesson yet.');
      } else {
        setAssessment(res.data.data);
      }
    } catch (err: any) {
      setError('No quiz available for this lesson yet.');
    } finally {
      setLoading(false);
    }
  };

  const startAttempt = async () => {
    try {
      const res = await api.post(`/assessments/${assessment.id}/attempts`);
      setAttempt(res.data.data);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to start attempt');
    }
  };

  const handleOptionChange = (questionId: string, optionIndex: number) => {
    setAnswers({ ...answers, [questionId]: optionIndex });
  };

  const submitAttempt = async () => {
    try {
      setSubmitting(true);
      const formattedAnswers = Object.keys(answers).map((qId) => ({
        questionId: qId,
        selectedIndex: answers[qId],
      }));

      const res = await api.post(`/assessments/attempts/${attempt.id}/submit`, {
        answers: formattedAnswers,
      });
      setResult(res.data.data);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to submit assessment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-black">Loading assessment...</div>;
  if (error) return (
    <div className="p-8 text-center">
      <p className="text-red-600 font-medium mb-4">{error}</p>
      <Link href={`/dashboard/courses/${courseId}`} className="text-blue-600 underline">Go back to course</Link>
    </div>
  );

  if (result) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="bg-white p-10 rounded-lg shadow-lg text-center max-w-md w-full">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Quiz Result</h2>
          <div className={`text-6xl font-bold mb-4 ${result.passed ? 'text-green-500' : 'text-red-500'}`}>
            {result.score}%
          </div>
          <p className="text-gray-600 mb-6">
            You got {result.correctCount} out of {result.totalQuestions} questions correct.
          </p>
          <p className={`font-bold mb-8 ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
            {result.passed ? 'Congratulations! You Passed.' : 'You Failed. Try again later.'}
          </p>
          <Link href={`/dashboard/courses/${courseId}`} className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
            Back to Course
          </Link>
        </div>
      </div>
    );
  }

  const latestVersion = assessment?.versions?.[0];
  const questions = latestVersion?.questions || [];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        <Link href={`/dashboard/courses/${courseId}`} className="text-sm text-blue-600 hover:underline mb-4 inline-block">
          &larr; Back to Course
        </Link>
        
        <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{assessment.title}</h1>
          <p className="text-gray-600 mb-8">Passing Score: {assessment.passingScore}%</p>

          {!attempt ? (
            <div className="text-center py-10">
              <p className="text-gray-600 mb-6">Ready to test your knowledge?</p>
              <button onClick={startAttempt} className="bg-blue-600 text-white px-8 py-3 rounded-md text-lg font-medium hover:bg-blue-700 transition">
                Start Quiz
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {questions.map((q: any, index: number) => (
                <div key={q.id} className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                  <p className="font-medium text-gray-900 mb-4">{index + 1}. {q.prompt}</p>
                  <div className="space-y-3">
                    {q.optionsJson.map((opt: string, optIdx: number) => (
                      <label key={optIdx} className="flex items-center space-x-3 cursor-pointer">
                        <input 
                          type="radio" 
                          name={q.id} 
                          checked={answers[q.id] === optIdx}
                          onChange={() => handleOptionChange(q.id, optIdx)}
                          className="w-4 h-4 text-blue-600"
                        />
                        <span className="text-gray-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              
              <div className="text-right">
                <button 
                  onClick={submitAttempt} 
                  disabled={submitting || Object.keys(answers).length < questions.length}
                  className="bg-green-600 text-white px-8 py-3 rounded-md font-medium hover:bg-green-700 transition disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Answers'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AssessmentPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-black">Loading...</div>}>
      <AssessmentContent />
    </Suspense>
  );
}
'use client';

import { useState, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';

function AssignmentContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const courseId = params.id as string;
  const lessonId = searchParams.get('lessonId');

  const [fileUrl, setFileUrl] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Hardcoded assignment ID for demo (in real app, fetch assignment ID by lessonId)
      // For simplicity, we assume assignment ID is in URL or fetched.
      // Let's just use a dummy endpoint for now.
      alert('File URL submitted! (Mock)');
      setSubmitted(true);
    } catch (err) {
      alert('Failed');
    }
  };

  return (
    <div className="p-8">
      <Link href={`/dashboard/courses/${courseId}`} className="text-blue-600 underline">&larr; Back to Course</Link>
      <div className="mt-4 bg-white p-8 rounded-lg shadow-md max-w-lg">
        <h1 className="text-2xl font-bold mb-4">Submit Assignment</h1>
        {submitted ? (
          <p className="text-green-600 font-bold">Your assignment has been submitted successfully!</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-gray-600">Paste your Google Drive / GitHub link below:</p>
            <input type="url" placeholder="https://github.com/your-repo" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} required className="w-full px-3 py-2 border rounded-md text-black" />
            <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded-md">Submit Assignment</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AssignmentPage() {
  return <Suspense><AssignmentContent /></Suspense>;
}
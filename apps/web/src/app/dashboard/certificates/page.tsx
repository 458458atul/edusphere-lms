'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/certificates/my').then((res) => {
      setCertificates(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/dashboard" className="text-sm text-blue-600 hover:underline mb-4 inline-block">
          &larr; Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Certificates</h1>

        {loading ? <p>Loading...</p> : certificates.length === 0 ? (
          <p className="text-gray-500">You haven't earned any certificates yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.map((cert) => (
              <div key={cert.id} className="bg-white p-6 rounded-lg shadow-md border-t-4 border-yellow-500 text-center">
                <h2 className="text-xl font-bold text-gray-900 mb-2">{cert.course.title}</h2>
                <p className="text-sm text-gray-500 mb-4">Certificate of Completion</p>
                <div className="bg-gray-100 p-4 rounded mb-4">
                  <p className="text-xs text-gray-500 uppercase tracking-widest">Certificate Number</p>
                  <p className="font-mono font-bold">{cert.certificateNumber}</p>
                </div>
                <p className="text-xs text-gray-400">Issued on {new Date(cert.issuedAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
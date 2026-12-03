'use client';

import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  
  const certRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    api.get('/certificates/my').then((res) => {
      setCertificates(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const downloadPDF = async (certId: string, courseTitle: string) => {
    const element = certRefs.current[certId];
    if (!element) return;

    try {
      setDownloading(certId);
      
      // Design ko high resolution mein capture karo
      const canvas = await html2canvas(element, { 
        scale: 3, // High quality
        useCORS: true 
      }); 
      const imgData = canvas.toDataURL('image/png');

      // PDF setup (Landscape A4)
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${courseTitle.replace(/\s+/g, '_')}_Certificate.pdf`);
      
    } catch (error) {
      alert('Failed to download PDF');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <Link href="/dashboard" className="text-sm text-blue-600 hover:underline mb-4 inline-block font-medium">
          &larr; Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Achievements</h1>

        {loading ? <p className="text-gray-600">Loading certificates...</p> : certificates.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-sm text-center border border-gray-200">
            <p className="text-gray-500">You haven't earned any certificates yet. Complete a course to get one!</p>
          </div>
        ) : (
          <div className="space-y-12">
            {certificates.map((cert) => (
              <div key={cert.id} className="flex flex-col items-center">
                
                {/* --- PREMIUM CERTIFICATE DESIGN START --- */}
                <div 
                  ref={(el) => { certRefs.current[cert.id] = el; }}
                  className="bg-white p-2 relative w-full max-w-4xl shadow-2xl"
                >
                  {/* Golden Border Frame */}
                  <div className="border-[8px] border-yellow-500 p-1">
                    <div className="border border-yellow-600 p-8 relative overflow-hidden bg-white">
                      
                      {/* Background Watermark (Optional design element) */}
                      <div className="absolute inset-0 opacity-[0.03] flex items-center justify-center pointer-events-none">
                        <svg className="w-96 h-96 text-black" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                      </div>

                      <div className="relative z-10 flex flex-col items-center text-center">
                        
                        {/* Logo / Header */}
                        <div className="mb-8">
                          <h2 className="text-4xl font-serif font-bold text-blue-900 tracking-wider mb-2">EduSphere</h2>
                          <p className="text-sm text-gray-500 uppercase tracking-[0.3em]">Learning Management System</p>
                        </div>

                        <h1 className="text-5xl font-serif font-bold text-gray-800 mb-6">Certificate of Completion</h1>
                        
                        <p className="text-lg text-gray-600 mb-6 italic">This certificate is proudly presented to</p>
                        
                        {/* User Name */}
                        <h2 className="text-5xl font-bold text-yellow-600 mb-6 font-serif border-b-2 border-gray-300 pb-2 px-12 inline-block">
                          {cert.user?.fullName || 'Student Name'}
                        </h2>
                        
                        <p className="text-lg text-gray-600 mb-4">for successfully completing the course</p>
                        
                        {/* Course Name */}
                        <h3 className="text-3xl font-bold text-gray-800 mb-12">
                          "{cert.course.title}"
                        </h3>

                        {/* Footer Details */}
                        <div className="w-full flex justify-between items-end mt-16 px-8">
                          <div className="text-center">
                            <p className="font-serif text-xl italic text-gray-700 border-b border-gray-400 pb-1 px-8 mb-2">EduSphere Team</p>
                            <p className="text-xs text-gray-500 uppercase tracking-widest">Authorized Signature</p>
                          </div>
                          
                          <div className="flex flex-col items-center justify-center">
                            {/* Golden Seal */}
                            <div className="w-24 h-24 rounded-full border-4 border-yellow-500 bg-yellow-50 flex items-center justify-center shadow-inner relative">
                               <span className="text-yellow-600 font-bold text-xs uppercase text-center leading-tight">Official<br/>Seal</span>
                               <div className="absolute inset-1 border border-dashed border-yellow-400 rounded-full"></div>
                            </div>
                          </div>

                          <div className="text-center">
                            <p className="font-mono text-sm text-gray-800 border-b border-gray-400 pb-1 px-4 mb-2">{new Date(cert.issuedAt).toLocaleDateString()}</p>
                            <p className="text-xs text-gray-500 uppercase tracking-widest">Date of Issue</p>
                          </div>
                        </div>

                        {/* Certificate Number bottom center */}
                        <div className="absolute bottom-2 w-full text-center">
                          <p className="text-xs text-gray-400 font-mono">Certificate ID: {cert.certificateNumber}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* --- PREMIUM CERTIFICATE DESIGN END --- */}

                {/* Download Button */}
                <button 
                  onClick={() => downloadPDF(cert.id, cert.course.title)}
                  disabled={downloading === cert.id}
                  className="mt-6 bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition font-medium flex justify-center items-center space-x-2 disabled:opacity-50 shadow-md"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                  </svg>
                  <span>{downloading === cert.id ? 'Generating Premium PDF...' : 'Download PDF'}</span>
                </button>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
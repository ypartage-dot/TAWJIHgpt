
import React from 'react';

interface LiveVoiceOverlayProps {
  onClose: () => void;
  status: string;
  transcription: string;
}

export const LiveVoiceOverlay: React.FC<LiveVoiceOverlayProps> = ({ onClose, status, transcription }) => {
  return (
    <div className="fixed inset-0 z-50 bg-blue-900/90 backdrop-blur-lg flex flex-col items-center justify-center p-6 text-white text-center">
      <div className="mb-12">
        <div className="relative">
          <div className="w-32 h-32 bg-blue-500 rounded-full animate-ping absolute inset-0 opacity-20"></div>
          <div className="w-32 h-32 bg-blue-400 rounded-full animate-pulse absolute inset-0 opacity-40"></div>
          <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center relative shadow-2xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
        </div>
      </div>
      
      <h2 className="text-2xl font-bold mb-2">TawjihGPT Live</h2>
      <p className="text-blue-200 text-sm mb-8">{status}</p>
      
      <div className="max-w-lg w-full bg-white/10 p-6 rounded-2xl min-h-[120px] mb-12 flex items-center justify-center border border-white/10">
        <p className="text-lg italic text-blue-50 leading-relaxed">
          {transcription || "أنا أسمعك الآن... تكلم معي عن طموحاتك الدراسية"}
        </p>
      </div>
      
      <button
        onClick={onClose}
        className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-full font-bold transition-all shadow-xl flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
        إنهاء المكالمة
      </button>
    </div>
  );
};

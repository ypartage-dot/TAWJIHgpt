
import React, { useState, useRef, useEffect } from 'react';
import { Message } from './types';
import { geminiService } from './services/geminiService';
import { geminiLiveService } from './services/geminiLiveService';
import { knowledgeService } from './services/knowledgeService';
import { ChatMessage } from './components/ChatMessage';
import { LiveVoiceOverlay } from './components/LiveVoiceOverlay';
import { OFFICIAL_LINKS, QUICK_QUESTIONS, ORIENTATION_PATHS, OFFLINE_KNOWLEDGE_BASE } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [liveTranscription, setLiveTranscription] = useState('');
  const [liveStatus, setLiveStatus] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showGuides, setShowGuides] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('tawjih_chat_history');
    if (saved) {
      try {
        setMessages(JSON.parse(saved).map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })));
      } catch (e) { console.error(e); }
    } else {
      setMessages([{
        role: 'model',
        text: 'مرحباً بك في TawjihGPT! 🇲🇦 أنا رفيقك في التوجيه المدرسي. لقد قمت بتحميل "دليل التوجيه الشامل" على جهازك، سأجيبك من خلاله حتى لو انقطع الإنترنت عنك.',
        timestamp: new Date()
      }]);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) localStorage.setItem('tawjih_chat_history', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading, showGuides]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', text: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    if (!isOnline) {
      // منطق البحث في الـ PDF المحلي (Offline)
      setTimeout(() => {
        const offlineAnswer = knowledgeService.searchOffline(text);
        const responseText = offlineAnswer 
          ? `(وضع الأوفلاين 📡) وجدت هذه المعلومات في دليل التوجيه المخزن:\n\n${offlineAnswer}`
          : "عذراً، أنا أعمل في وضع الأوفلاين حالياً ولم أجد هذه المعلومة المحددة في الدليل المخزن. يرجى الاتصال بالإنترنت لسؤال الذكاء الاصطناعي بشكل أوسع.";
        
        setMessages(prev => [...prev, {
          role: 'model',
          text: responseText,
          timestamp: new Date()
        }]);
        setIsLoading(false);
      }, 800);
      return;
    }

    try {
      const response = await geminiService.sendMessage(messages, text);
      setMessages(prev => [...prev, {
        role: 'model',
        text: response.text,
        sources: response.sources,
        timestamp: new Date()
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: 'حدث خطأ في الاتصال.', timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const startLiveConversation = async () => {
    if (!isOnline) return;
    setIsLiveActive(true);
    try {
      await geminiLiveService.start({
        onMessage: (text, isUser) => {
          setLiveTranscription(text);
          setLiveStatus(isUser ? 'أسمعك...' : 'أجيبك...');
        },
        onError: () => setIsLiveActive(false),
        onClose: () => setIsLiveActive(false),
      });
    } catch (e) { setIsLiveActive(false); }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-['Cairo']" dir="rtl">
      {isLiveActive && <LiveVoiceOverlay onClose={() => { geminiLiveService.stop(); setIsLiveActive(false); }} status={liveStatus} transcription={liveTranscription} />}
      
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-l border-slate-200 p-6 flex-shrink-0">
        <div className="flex items-center gap-2 mb-8 text-blue-600">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
          <h1 className="text-xl font-bold">TawjihGPT</h1>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <button onClick={() => setShowGuides(!showGuides)} className="w-full mb-4 p-3 bg-blue-50 text-blue-700 rounded-xl font-bold text-sm border border-blue-100 hover:bg-blue-100 transition-all flex items-center justify-between">
            <span>📖 تصفح دليل التوجيه (Offline)</span>
            <svg className={`w-4 h-4 transition-transform ${showGuides ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </button>

          <div className="space-y-4">
            <h2 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">روابط سريعة</h2>
            <div className="space-y-1">
              {OFFICIAL_LINKS.map((link, i) => (
                <a key={i} href={link.url} target="_blank" className="block p-2 text-xs text-slate-600 hover:text-blue-600 hover:bg-slate-50 rounded-lg truncate transition-all">
                   🔗 {link.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100">
           <div className={`p-3 rounded-xl text-[10px] font-bold text-center ${isOnline ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
              {isOnline ? '● الذكاء الاصطناعي نشط' : '○ وضع الدليل المحلي (بدون نت)'}
           </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 bg-white md:bg-slate-50">
        <header className="bg-white/80 backdrop-blur-md p-4 border-b border-slate-200 flex items-center justify-between lg:px-8">
          <div className="flex items-center gap-3">
             <div className="lg:hidden bg-blue-600 text-white p-2 rounded-lg"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg></div>
             <div>
               <h2 className="font-bold text-slate-800 text-sm md:text-base">مساعد التوجيه المغربي</h2>
               <p className="text-[10px] text-slate-500">{isOnline ? 'إجابات مدعومة بالذكاء الاصطناعي' : 'إجابات من الدليل المحلي'}</p>
             </div>
          </div>
          {isOnline && (
            <button onClick={startLiveConversation} className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-all">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
            </button>
          )}
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar space-y-4">
          <div className="max-w-3xl mx-auto space-y-6">
            
            {showGuides && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-in fade-in zoom-in duration-300">
                {OFFLINE_KNOWLEDGE_BASE.map((item, i) => (
                  <div key={i} className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 shadow-sm">
                    <h3 className="font-bold text-blue-800 text-xs mb-2">📌 {item.title}</h3>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{item.content}</p>
                  </div>
                ))}
              </div>
            )}

            {messages.length <= 1 && !showGuides && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {ORIENTATION_PATHS.map(p => (
                  <button key={p.id} onClick={() => handleSend(`معلومات عن ${p.title}`)} className="p-4 bg-white border border-slate-200 rounded-2xl text-right hover:border-blue-500 hover:shadow-lg transition-all">
                    <span className="text-2xl mb-2 block">{p.icon}</span>
                    <h4 className="font-bold text-slate-800 text-xs mb-1">{p.title}</h4>
                    <p className="text-[10px] text-slate-500 leading-tight">{p.description}</p>
                  </button>
                ))}
              </div>
            )}

            {messages.map((m, i) => <ChatMessage key={i} message={m} />)}
            {isLoading && <div className="flex gap-1 p-4 bg-slate-100 w-16 rounded-2xl animate-pulse"><div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></div><div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></div></div>}
          </div>
        </div>

        <div className="p-4 md:p-6 bg-white border-t border-slate-200">
          <div className="max-w-3xl mx-auto">
             <div className="flex overflow-x-auto gap-2 mb-4 no-scrollbar pb-1">
                {QUICK_QUESTIONS.map((q, i) => (
                  <button key={i} onClick={() => handleSend(q)} className="whitespace-nowrap px-4 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-full text-[10px] font-bold text-slate-600 transition-all border border-slate-200">{q}</button>
                ))}
             </div>
             <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isOnline ? "اسأل عن أي مدرسة أو شعبة..." : "ابحث في الدليل المحلي (بدون إنترنت)..."}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm md:text-base transition-all"
                />
                <button type="submit" disabled={!input.trim() || isLoading} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-4 rounded-2xl shadow-lg shadow-blue-200 transition-all transform active:scale-95">
                  <svg className="w-6 h-6 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                </button>
             </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

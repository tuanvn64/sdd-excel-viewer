
import React, { useState, useEffect, useMemo } from 'react';
import { translations } from './constants/translations';
import { ExcelViewerPage } from './pages/ExcelViewerPage';
import { Header } from './components/Layout/Header';

export default function App() {
  // Đồng bộ URL ngay từ khi khởi tạo
  const getInitialParams = () => new URLSearchParams(window.location.search);
  const [urlParams, setUrlParams] = useState(getInitialParams());

  // Lắng nghe sự thay đổi của URL
  useEffect(() => {
    const handleLocationChange = () => {
      const params = new URLSearchParams(window.location.search);
      setUrlParams(params);
    };
    
    window.addEventListener('popstate', handleLocationChange);
    const originalPushState = window.history.pushState;
    window.history.pushState = function(...args) {
      originalPushState.apply(this, args);
      handleLocationChange();
    };
    
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.history.pushState = originalPushState;
    };
  }, []);

  const isSharedMode = useMemo(() => {
    return urlParams.get('view') === 'excel' && !!urlParams.get('fileId');
  }, [urlParams]);

  const [lang, setLang] = useState<string>(() => {
    const saved = localStorage.getItem('app_lang');
    if (saved) return saved;
    const browserLang = navigator.language.split('-')[0];
    return translations[browserLang] ? browserLang : 'en';
  });

  const t = translations[lang] || translations.en;

  useEffect(() => {
    localStorage.setItem('app_lang', lang);
  }, [lang]);

  return (
    <div className="flex min-h-screen bg-white font-sans text-slate-800 overflow-hidden">
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50/30">
        <Header 
          lang={lang}
          setLang={setLang}
          t={t}
          isSharedMode={isSharedMode}
        />

        <div className="flex-1 overflow-auto animate-in fade-in duration-500 flex flex-col">
          <ExcelViewerPage t={t} lang={lang} />
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
        
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes zoom-in { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes slide-in-from-bottom { from { transform: translateY(1rem); } to { transform: translateY(0); } }
        .animate-in { animation-fill-mode: forwards; }
        .zoom-in { animation: zoom-in 0.3s ease-out forwards; }
        .fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
}

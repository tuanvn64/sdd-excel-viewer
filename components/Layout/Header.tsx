
import React from 'react';
import { languages } from '../../constants/translations';

interface HeaderProps {
  lang: string;
  setLang: (lang: string) => void;
  t: any;
  isSharedMode?: boolean;
}

export const Header = ({
  lang,
  setLang,
  t,
  isSharedMode = false
}: HeaderProps) => {
  // Pre-calculate the current language object
  const currentLanguage = languages.find(l => l.code === lang) || languages[0];

  return (
    <header className="h-12 md:h-16 px-4 md:px-10 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-slate-100 flex-shrink-0 sticky top-0 z-40 shadow-sm">
      <div className="flex items-center space-x-2 md:space-x-4">
        <h2 className="text-[10px] md:text-sm font-black text-slate-400 uppercase tracking-widest truncate">
          {isSharedMode ? t.shared_view_title : t.excel_title}
        </h2>
      </div>

      <div className="flex items-center space-x-3 md:space-x-6">
        <div className="relative group">
          <button className="flex items-center space-x-1 md:space-x-2 px-2 py-1 md:px-3 md:py-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-all text-[10px] md:text-sm font-bold min-w-[90px] md:min-w-[140px] justify-between">
            <div className="flex items-center space-x-1 md:space-x-2 truncate">
              <span className="flex-shrink-0 text-sm md:text-base">{currentLanguage.flag}</span>
              <span className="truncate">{currentLanguage.name}</span>
            </div>
            <svg className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>
          <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all max-h-[70vh] overflow-y-auto z-[60] custom-scrollbar">
            {languages.map(l => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`w-full text-left px-5 py-3 text-sm hover:bg-blue-50 transition-colors flex items-center space-x-3 ${lang === l.code ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-700'}`}
              >
                <span className="text-lg flex-shrink-0">{l.flag}</span>
                <span className="truncate">{l.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};

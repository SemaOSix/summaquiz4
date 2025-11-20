import React from 'react';
import { StudyMode } from '../types';

interface ModeSelectionProps {
  onSelect: (mode: StudyMode) => void;
}

export const ModeSelection: React.FC<ModeSelectionProps> = ({ onSelect }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-4">Что будем изучать сегодня?</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
          Выберите режим работы: анализ учебных материалов или практика лексики.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Material Analysis Card */}
        <button
          onClick={() => onSelect(StudyMode.MATERIAL_ANALYSIS)}
          className="group relative bg-white dark:bg-gray-800 rounded-3xl p-8 border-2 border-slate-100 dark:border-gray-700 shadow-sm hover:shadow-xl hover:border-brand-200 dark:hover:border-brand-700 transition-all duration-300 text-left flex flex-col h-full overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-32 bg-brand-50 dark:bg-brand-900/20 rounded-full translate-x-10 -translate-y-10 group-hover:bg-brand-100 dark:group-hover:bg-brand-900/40 transition-colors"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform duration-300 shadow-inner">
              📚
            </div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-3 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              Анализ материалов
            </h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              Загрузите статьи, лекции или главы книг. Мы составим краткое содержание, выделим главные мысли и создадим тест на понимание прочитанного.
            </p>
            <div className="mt-auto flex items-center gap-2 text-brand-600 dark:text-brand-400 font-semibold group-hover:translate-x-2 transition-transform">
              Начать работу
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </div>
          </div>
        </button>

        {/* Vocabulary Practice Card */}
        <button
          onClick={() => onSelect(StudyMode.VOCABULARY_PRACTICE)}
          className="group relative bg-white dark:bg-gray-800 rounded-3xl p-8 border-2 border-slate-100 dark:border-gray-700 shadow-sm hover:shadow-xl hover:border-purple-200 dark:hover:border-purple-700 transition-all duration-300 text-left flex flex-col h-full overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-32 bg-purple-50 dark:bg-purple-900/20 rounded-full translate-x-10 -translate-y-10 group-hover:bg-purple-100 dark:group-hover:bg-purple-900/40 transition-colors"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform duration-300 shadow-inner">
              🗣️
            </div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-3 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              Лингвистическая практика
            </h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              Загрузите списки слов, словари или тексты на иностранном языке. Мы создадим упражнения на запоминание, перевод и использование слов в контексте.
            </p>
            <div className="mt-auto flex items-center gap-2 text-purple-600 dark:text-purple-400 font-semibold group-hover:translate-x-2 transition-transform">
              Тренировать слова
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
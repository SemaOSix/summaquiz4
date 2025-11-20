import React, { useState } from 'react';
import { StudyMode, MaterialType, LinguisticFocus } from '../types';

interface ResourceTypeSelectorProps {
  mode: StudyMode;
  onSelectMaterial: (type: MaterialType, isChapterAnalysis: boolean) => void;
  onSelectLinguistic: (focus: LinguisticFocus) => void;
  onBack: () => void;
}

export const ResourceTypeSelector: React.FC<ResourceTypeSelectorProps> = ({ 
  mode, 
  onSelectMaterial, 
  onSelectLinguistic, 
  onBack 
}) => {
  const [selectedMatType, setSelectedMatType] = useState<MaterialType | null>(null);
  const [isChapterAnalysis, setIsChapterAnalysis] = useState(false);

  if (mode === StudyMode.MATERIAL_ANALYSIS) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Что будем разбирать?</h2>
          <p className="text-slate-500 dark:text-slate-400">Укажите тип материала для более точного анализа</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { id: MaterialType.BOOK, label: "Книга", icon: "📖" },
            { id: MaterialType.ARTICLE, label: "Научная статья", icon: "🔬" },
            { id: MaterialType.LECTURE, label: "Лекция", icon: "🎙️" },
            { id: MaterialType.TICKETS, label: "Билеты", icon: "🎫" },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedMatType(type.id as MaterialType)}
              className={`
                flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all duration-200
                ${selectedMatType === type.id 
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 shadow-md transform scale-105' 
                  : 'border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-brand-200 dark:hover:border-gray-600 hover:bg-slate-50 dark:hover:bg-gray-700 text-slate-600 dark:text-slate-300'
                }
              `}
            >
              <div className="text-4xl mb-3">{type.icon}</div>
              <div className="font-semibold">{type.label}</div>
            </button>
          ))}
        </div>

        {/* Options specific to Book */}
        {selectedMatType === MaterialType.BOOK && (
          <div className="max-w-md mx-auto bg-white dark:bg-gray-800 p-6 rounded-xl border border-slate-200 dark:border-gray-700 shadow-sm mb-8 animate-fade-in">
            <label className="flex items-center gap-4 cursor-pointer group">
              <div className={`
                w-6 h-6 rounded border-2 flex items-center justify-center transition-colors
                ${isChapterAnalysis ? 'bg-brand-600 border-brand-600' : 'border-slate-300 dark:border-gray-500 bg-white dark:bg-gray-700 group-hover:border-brand-400'}
              `}>
                {isChapterAnalysis && <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
              </div>
              <input 
                type="checkbox" 
                className="hidden" 
                checked={isChapterAnalysis} 
                onChange={(e) => setIsChapterAnalysis(e.target.checked)} 
              />
              <div className="flex-1">
                <span className="block font-medium text-slate-800 dark:text-white">Анализ по главам</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Структурировать конспект отдельно для каждой главы</span>
              </div>
            </label>
          </div>
        )}

        <div className="flex justify-center gap-4 mt-8">
          <button 
            onClick={onBack}
            className="px-6 py-3 rounded-xl font-medium text-slate-500 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors"
          >
            Назад
          </button>
          <button
            onClick={() => selectedMatType && onSelectMaterial(selectedMatType, isChapterAnalysis)}
            disabled={!selectedMatType}
            className={`
              px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all transform
              ${selectedMatType 
                ? 'bg-brand-600 hover:bg-brand-700 hover:-translate-y-0.5 shadow-brand-200 dark:shadow-none' 
                : 'bg-slate-200 dark:bg-gray-700 text-slate-400 dark:text-gray-500 cursor-not-allowed shadow-none'
              }
            `}
          >
            Продолжить
          </button>
        </div>
      </div>
    );
  }

  // Linguistic Mode
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Что тренируем?</h2>
        <p className="text-slate-500 dark:text-slate-400">Выберите основной навык для практики</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
        <button
          onClick={() => onSelectLinguistic(LinguisticFocus.VOCABULARY)}
          className="group relative overflow-hidden p-8 rounded-3xl border-2 border-purple-100 dark:border-purple-900/30 bg-white dark:bg-gray-800 hover:border-purple-300 dark:hover:border-purple-700 hover:shadow-xl transition-all duration-300 text-left"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 dark:bg-purple-900/20 rounded-full translate-x-10 -translate-y-10 group-hover:bg-purple-100 dark:group-hover:bg-purple-900/40 transition-colors"></div>
          <div className="relative z-10">
            <div className="text-5xl mb-4">📚</div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">Лексика</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Расширение словарного запаса, перевод, синонимы и использование слов в контексте.
            </p>
          </div>
        </button>

        <button
          onClick={() => onSelectLinguistic(LinguisticFocus.SPEAKING)}
          className="group relative overflow-hidden p-8 rounded-3xl border-2 border-pink-100 dark:border-pink-900/30 bg-white dark:bg-gray-800 hover:border-pink-300 dark:hover:border-pink-700 hover:shadow-xl transition-all duration-300 text-left"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-pink-50 dark:bg-pink-900/20 rounded-full translate-x-10 -translate-y-10 group-hover:bg-pink-100 dark:group-hover:bg-pink-900/40 transition-colors"></div>
          <div className="relative z-10">
            <div className="text-5xl mb-4">🗣️</div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2 group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">Говорение</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Тренировка произношения, чтение вслух и фразы для устной коммуникации.
            </p>
          </div>
        </button>
      </div>

      <div className="mt-12 text-center">
         <button 
            onClick={onBack}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 font-medium transition-colors"
          >
            ← Вернуться к выбору режима
          </button>
      </div>
    </div>
  );
};
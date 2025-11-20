import React, { useState, useEffect } from 'react';
import { PrepFormat } from '../types';

interface FormatSelectionProps {
  onSelect: (format: PrepFormat, questionCount: number) => void;
  onBack: () => void;
}

export const FormatSelection: React.FC<FormatSelectionProps> = ({ onSelect, onBack }) => {
  const [selectedFormat, setSelectedFormat] = useState<PrepFormat | null>(null);
  const [questionCount, setQuestionCount] = useState<number>(5);

  const formats = [
    {
      id: PrepFormat.QUICK_REVIEW,
      title: "Быстрый обзор",
      desc: "Краткая выжимка и легкий тест.",
      icon: "⚡",
      iconBg: "bg-blue-50 dark:bg-blue-900/50",
      defaultCount: 3,
      color: "border-blue-200 bg-blue-50/30"
    },
    {
      id: PrepFormat.DEEP_DIVE,
      title: "Глубокий анализ",
      desc: "Подробный конспект и разноплановые вопросы.",
      icon: "🧠",
      iconBg: "bg-indigo-50 dark:bg-indigo-900/50",
      defaultCount: 7,
      color: "border-indigo-200 bg-indigo-50/30"
    },
    {
      id: PrepFormat.EXAM_PREP,
      title: "Экзамен",
      desc: "Сложный тест, акцент на термины.",
      icon: "🎓",
      iconBg: "bg-purple-50 dark:bg-purple-900/50",
      defaultCount: 10,
      color: "border-purple-200 bg-purple-50/30"
    }
  ];

  // Update slider when format changes
  useEffect(() => {
    if (selectedFormat) {
      const fmt = formats.find(f => f.id === selectedFormat);
      if (fmt) setQuestionCount(fmt.defaultCount);
    }
  }, [selectedFormat]);

  const handleStart = () => {
    if (selectedFormat) {
      onSelect(selectedFormat, questionCount);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Настройка обучения</h2>
        <p className="text-slate-500 dark:text-slate-400">Выберите формат и параметры теста</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        {formats.map((fmt) => {
          const isSelected = selectedFormat === fmt.id;
          return (
            <button
              key={fmt.id}
              onClick={() => setSelectedFormat(fmt.id)}
              className={`
                flex flex-col items-start text-left p-6 rounded-2xl border-2 transition-all duration-200 relative overflow-hidden
                ${isSelected 
                  ? `border-brand-500 ring-4 ring-brand-50/50 dark:ring-brand-900/30 shadow-xl scale-105 bg-white dark:bg-gray-800 z-10` 
                  : 'border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-brand-200 dark:hover:border-gray-600 hover:shadow-md text-slate-600 dark:text-slate-300'
                }
              `}
            >
              {isSelected && (
                <div className="absolute top-3 right-3 text-brand-600 dark:text-brand-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                </div>
              )}
              
              <div className={`w-12 h-12 rounded-xl ${fmt.iconBg} text-2xl flex items-center justify-center mb-4 transition-transform ${isSelected ? 'scale-110' : ''}`}>
                {fmt.icon}
              </div>
              <h3 className={`text-xl font-bold mb-2 ${isSelected ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                {fmt.title}
              </h3>
              <p className="text-sm opacity-80 leading-relaxed">
                {fmt.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Settings Section - Only visible when format selected */}
      <div className={`transition-all duration-500 ease-in-out overflow-hidden ${selectedFormat ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-slate-200 dark:border-gray-700 p-8 shadow-sm max-w-2xl mx-auto">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            <span className="w-1 h-6 bg-brand-500 rounded-full"></span>
            Количество вопросов
          </h3>
          
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <input 
                type="range" 
                min="1" 
                max="20" 
                step="1"
                value={questionCount}
                onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                className="w-full h-3 bg-slate-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-brand-600 hover:accent-brand-500"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-2 font-medium px-1">
                <span>1 вопрос</span>
                <span>10 вопросов</span>
                <span>20 вопросов</span>
              </div>
            </div>
            <div className="w-16 h-16 bg-brand-50 dark:bg-brand-900/20 rounded-xl flex flex-col items-center justify-center border border-brand-100 dark:border-brand-900 flex-shrink-0">
              <span className="text-2xl font-bold text-brand-600 dark:text-brand-400 leading-none">{questionCount}</span>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-gray-700 flex justify-end gap-4">
             <button 
              onClick={onBack}
              className="px-6 py-3 rounded-xl font-medium text-slate-500 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors"
            >
              Назад
            </button>
            <button
              onClick={handleStart}
              className="px-8 py-3 rounded-xl font-bold bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-200 dark:shadow-none transform transition-all hover:-translate-y-0.5 hover:shadow-brand-300"
            >
              Начать анализ
            </button>
          </div>
        </div>
      </div>
      
      {!selectedFormat && (
        <div className="mt-8 text-center">
          <button 
            onClick={onBack}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 font-medium"
          >
            Назад к загрузке
          </button>
        </div>
      )}
    </div>
  );
};
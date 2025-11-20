import React, { useCallback, useState } from 'react';
import { extractTextFromFile } from '../services/fileService';
import { UploadedFile, StudyMode } from '../types';

interface FileUploadProps {
  onFileLoaded: (file: UploadedFile) => void;
  mode: StudyMode;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileLoaded, mode }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);

  const isVocab = mode === StudyMode.VOCABULARY_PRACTICE;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = async (file: File) => {
    setError(null);
    setIsReading(true);

    const validExtensions = ['txt', 'md', 'pdf', 'docx'];
    const ext = file.name.split('.').pop()?.toLowerCase();

    if (!ext || !validExtensions.includes(ext)) {
      setError('Пожалуйста, загрузите поддерживаемый файл (.txt, .md, .pdf, .docx)');
      setIsReading(false);
      return;
    }

    try {
      const text = await extractTextFromFile(file);
      if (text.length < 10) {
        throw new Error("Файл содержит слишком мало текста");
      }
      onFileLoaded({
        name: file.name,
        content: text,
        size: file.size,
        type: ext
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ошибка при чтении файла');
    } finally {
      setIsReading(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, [onFileLoaded]); 

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-10 transition-all duration-300 text-center
          ${isDragging 
            ? isVocab ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
            : 'border-slate-300 dark:border-gray-600 hover:bg-slate-50 dark:hover:bg-gray-800'
          }
          ${!isDragging && !isVocab ? 'hover:border-brand-400' : ''}
          ${!isDragging && isVocab ? 'hover:border-purple-400' : ''}
        `}
      >
        {isReading ? (
           <div className="flex flex-col items-center gap-4 py-8">
             <div className={`w-8 h-8 border-2 border-t-transparent rounded-full animate-spin ${isVocab ? 'border-purple-500' : 'border-brand-500'}`}></div>
             <p className={`${isVocab ? 'text-purple-600 dark:text-purple-400' : 'text-brand-600 dark:text-brand-400'} font-medium`}>Чтение файла...</p>
           </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className={`p-4 rounded-full ${isDragging 
                ? isVocab ? 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300' : 'bg-brand-100 text-brand-600 dark:bg-brand-900 dark:text-brand-300' 
                : 'bg-slate-100 text-slate-400 dark:bg-gray-700 dark:text-gray-400'
              }`}>
              {isVocab ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="12" y1="18" x2="12" y2="12"></line>
                  <line x1="9" y1="15" x2="15" y2="15"></line>
                </svg>
              )}
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-200 mb-1">
                {isVocab ? 'Загрузите словарь или список слов' : 'Перетащите учебный материал сюда'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                Поддерживаются .pdf, .docx, .txt, .md
              </p>
              <label className="inline-block">
                <span className={`
                  px-6 py-2 rounded-lg cursor-pointer transition-colors shadow-sm text-sm font-medium text-white
                  ${isVocab ? 'bg-purple-600 hover:bg-purple-700' : 'bg-brand-600 hover:bg-brand-700'}
                `}>
                  Выбрать файл
                </span>
                <input 
                  type="file" 
                  className="hidden" 
                  accept=".txt,.md,.pdf,.docx"
                  onChange={handleInputChange}
                />
              </label>
            </div>
          </div>
        )}
      </div>
      
      {error && (
        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm text-center border border-red-100 dark:border-red-800">
          {error}
        </div>
      )}
    </div>
  );
};
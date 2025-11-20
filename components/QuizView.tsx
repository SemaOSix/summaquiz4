import React, { useState, useEffect, useRef } from 'react';
import { QuizData, QuestionType, MatchingPair } from '../types';

// Add types for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface QuizViewProps {
  quiz: QuizData;
  onBack: () => void;
  onFinish: (score: number, total: number) => void;
  onRegenerate: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({ quiz, onBack, onFinish, onRegenerate }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  // State for different input types
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [textAnswer, setTextAnswer] = useState('');
  const [matchAnswers, setMatchAnswers] = useState<Record<string, string>>({});

  // State for Speaking
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognitionLang, setRecognitionLang] = useState('zh-CN'); // Default to Chinese for vocab practice if detected

  const recognitionRef = useRef<any>(null);

  const question = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / quiz.questions.length) * 100;

  // Reset local state when question changes
  React.useEffect(() => {
    setSelectedOption(null);
    setTextAnswer('');
    setMatchAnswers({});
    setTranscript('');
    setIsAnswered(false);
    setIsRecording(false);
  }, [currentQuestionIndex]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      
      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        // Use final if available, otherwise show interim
        if (finalTranscript) {
           setTranscript(finalTranscript);
           setIsRecording(false); 
        } else {
           setTranscript(interimTranscript);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsRecording(false);
      };
      
      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Ваш браузер не поддерживает голосовой ввод. Попробуйте Chrome.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setTranscript('');
      recognitionRef.current.lang = recognitionLang;
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleCheck = () => {
    setIsAnswered(true);
    let isCorrect = false;

    if (question.type === QuestionType.MULTIPLE_CHOICE) {
      if (selectedOption === question.correctAnswerIndex) isCorrect = true;
    } 
    else if (question.type === QuestionType.SHORT_ANSWER) {
      const userAnswer = textAnswer.trim().toLowerCase();
      const correctAnswer = question.correctAnswerText?.trim().toLowerCase() || "";
      if (userAnswer === correctAnswer) isCorrect = true;
    }
    else if (question.type === QuestionType.MATCHING) {
      isCorrect = true;
      question.matchingPairs?.forEach(pair => {
        if (matchAnswers[pair.left] !== pair.right) isCorrect = false;
      });
      if (Object.keys(matchAnswers).length !== question.matchingPairs?.length) isCorrect = false;
    }
    else if (question.type === QuestionType.SPEAKING) {
      // Remove punctuation for comparison
      const cleanTranscript = transcript.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()。，！？]/g,"").toLowerCase().trim();
      const cleanExpected = (question.correctAnswerText || "").replace(/[.,\/#!$%\^&\*;:{}=\-_`~()。，！？]/g,"").toLowerCase().trim();
      if (cleanTranscript === cleanExpected) isCorrect = true;
    }

    if (isCorrect) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setShowResult(true);
      onFinish(score, quiz.questions.length);
    }
  };

  // Renderers
  const renderMultipleChoice = () => (
    <div className="space-y-3">
      {question.options?.map((option, idx) => {
        let buttonStyle = "border-slate-200 dark:border-gray-600 hover:border-brand-300 dark:hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/20 text-slate-700 dark:text-slate-200";
        
        if (isAnswered) {
          if (idx === question.correctAnswerIndex) {
            buttonStyle = "border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium";
          } else if (idx === selectedOption) {
            buttonStyle = "border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400";
          } else {
            buttonStyle = "border-slate-100 dark:border-gray-700 opacity-50 dark:text-slate-500";
          }
        } else if (selectedOption === idx) {
          buttonStyle = "border-brand-500 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400 font-medium ring-1 ring-brand-500";
        }

        return (
          <button
            key={idx}
            onClick={() => !isAnswered && setSelectedOption(idx)}
            disabled={isAnswered}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${buttonStyle}`}
          >
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full border-2 border-current opacity-40 text-xs flex items-center justify-center mt-0.5">
                {String.fromCharCode(65 + idx)}
              </span>
              <span>{option}</span>
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderShortAnswer = () => (
    <div className="mt-4">
      <input
        type="text"
        value={textAnswer}
        onChange={(e) => setTextAnswer(e.target.value)}
        disabled={isAnswered}
        placeholder="Введите ваш ответ..."
        className={`w-full p-4 rounded-xl border-2 outline-none transition-all dark:bg-gray-700 dark:text-white ${
          isAnswered 
            ? textAnswer.trim().toLowerCase() === question.correctAnswerText?.trim().toLowerCase()
              ? "border-green-500 bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-400"
              : "border-red-500 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-400"
            : "border-slate-200 dark:border-gray-600 focus:border-brand-500 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/50"
        }`}
      />
      {isAnswered && (
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Правильный ответ: <span className="font-bold text-slate-700 dark:text-slate-200">{question.correctAnswerText}</span>
        </p>
      )}
    </div>
  );

  const renderMatching = () => {
    const rights = React.useMemo(() => {
      if (!question.matchingPairs) return [];
      return [...question.matchingPairs].map(p => p.right).sort(() => Math.random() - 0.5);
    }, [question.id]);

    return (
      <div className="space-y-4 mt-4">
        {question.matchingPairs?.map((pair, idx) => (
          <div key={idx} className="flex flex-col sm:flex-row gap-4 items-center bg-slate-50 dark:bg-gray-700 p-3 rounded-lg">
             <div className="flex-1 font-medium text-slate-700 dark:text-slate-200">{pair.left}</div>
             <div className="hidden sm:block text-slate-300 dark:text-slate-500">→</div>
             <div className="flex-1 w-full">
                <select
                  disabled={isAnswered}
                  className={`w-full p-2 rounded-lg border-2 outline-none dark:bg-gray-800 dark:text-white ${
                    isAnswered
                      ? matchAnswers[pair.left] === pair.right
                        ? "border-green-500 bg-green-50 dark:bg-green-900/30"
                        : "border-red-500 bg-red-50 dark:bg-red-900/30"
                      : "border-slate-200 dark:border-gray-600 focus:border-brand-500"
                  }`}
                  value={matchAnswers[pair.left] || ""}
                  onChange={(e) => setMatchAnswers(prev => ({...prev, [pair.left]: e.target.value}))}
                >
                  <option value="" disabled>Выберите соответствие</option>
                  {rights.map((r, i) => (
                    <option key={i} value={r}>{r}</option>
                  ))}
                </select>
             </div>
          </div>
        ))}
      </div>
    );
  };

  const renderSpeaking = () => {
    // Helper to check if answer is correct (duplicated logic for UI feedback)
    const cleanTranscript = transcript.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()。，！？]/g,"").toLowerCase().trim();
    const cleanExpected = (question.correctAnswerText || "").replace(/[.,\/#!$%\^&\*;:{}=\-_`~()。，！？]/g,"").toLowerCase().trim();
    const isCorrect = isAnswered && cleanTranscript === cleanExpected;

    return (
      <div className="mt-6 flex flex-col items-center gap-6">
        {/* Language Selector */}
        {!isAnswered && (
          <div className="self-end text-xs flex items-center gap-2">
            <span className="text-slate-400 dark:text-slate-500">Язык распознавания:</span>
            <select 
              value={recognitionLang}
              onChange={(e) => setRecognitionLang(e.target.value)}
              className="bg-slate-100 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded px-2 py-1 text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="zh-CN">Китайский (zh-CN)</option>
              <option value="en-US">Английский (en-US)</option>
              <option value="ru-RU">Русский (ru-RU)</option>
              <option value="de-DE">Немецкий (de-DE)</option>
              <option value="es-ES">Испанский (es-ES)</option>
            </select>
          </div>
        )}

        <button
          onClick={toggleRecording}
          disabled={isAnswered}
          className={`
            w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 relative
            ${isAnswered 
               ? 'bg-slate-100 dark:bg-gray-700 text-slate-400 cursor-default' 
               : isRecording 
                  ? 'bg-red-500 text-white shadow-xl scale-110' 
                  : 'bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 hover:bg-brand-200 dark:hover:bg-brand-900/70 hover:scale-105'
            }
          `}
        >
           {isRecording && (
             <span className="absolute w-full h-full rounded-full bg-red-500 opacity-50 animate-ping"></span>
           )}
           <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
             <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
             <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
             <line x1="12" y1="19" x2="12" y2="23"></line>
             <line x1="8" y1="23" x2="16" y2="23"></line>
           </svg>
        </button>

        <div className={`w-full p-4 rounded-xl border-2 text-center min-h-[80px] flex items-center justify-center ${
          isAnswered 
            ? isCorrect 
              ? "border-green-500 bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-400"
              : "border-red-500 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-400"
            : "border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-800 text-slate-600 dark:text-slate-300"
        }`}>
          {transcript ? (
             <span className="text-lg font-medium">"{transcript}"</span>
          ) : (
             <span className="text-slate-400 text-sm">Нажмите на микрофон и произнесите фразу</span>
          )}
        </div>

        {isAnswered && !isCorrect && (
          <div className="text-sm text-slate-500 dark:text-slate-400 text-center animate-fade-in">
            Ожидалось: <span className="font-bold text-slate-700 dark:text-slate-200">{question.correctAnswerText}</span>
          </div>
        )}
      </div>
    );
  };

  if (showResult) {
    const xpGained = score * 10;
    
    return (
      <div className="max-w-xl mx-auto px-4 text-center py-12 animate-fade-in">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-10 border border-slate-100 dark:border-gray-700 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 to-brand-600"></div>
          
          <div className="w-24 h-24 bg-brand-50 dark:bg-brand-900/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <span className="text-5xl">🎉</span>
          </div>
          
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Тест завершен!</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8">Вы ответили правильно на {score} из {quiz.questions.length} вопросов.</p>
          
          <div className="bg-gradient-to-br from-brand-500 to-brand-600 text-white p-6 rounded-2xl shadow-lg shadow-brand-200 dark:shadow-none mb-8 transform transition-transform hover:scale-105">
             <div className="text-xs font-bold text-brand-100 uppercase tracking-widest mb-1">Заработано очков</div>
             <div className="text-5xl font-bold mb-1">+{xpGained} XP</div>
             <div className="text-brand-100 text-sm">Отличная работа!</div>
          </div>

          <div className="relative h-4 bg-slate-100 dark:bg-gray-700 rounded-full overflow-hidden mb-8">
            <div 
              className="absolute top-0 left-0 h-full bg-brand-500 transition-all duration-1000 ease-out"
              style={{ width: `${(score / quiz.questions.length) * 100}%` }}
            ></div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={onRegenerate}
              className="bg-brand-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-700 shadow-lg shadow-brand-200 dark:shadow-none transition-all transform hover:-translate-y-0.5 w-full flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/></svg>
              Новый тест (другие вопросы)
            </button>
            
            <button
              onClick={onBack}
              className="bg-white dark:bg-gray-700 border-2 border-slate-200 dark:border-gray-600 text-slate-600 dark:text-slate-200 px-8 py-3 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-gray-600 hover:border-slate-300 transition-all w-full"
            >
              Вернуться к материалам
            </button>
          </div>
        </div>
      </div>
    );
  }

  const canCheck = 
    (question.type === QuestionType.MULTIPLE_CHOICE && selectedOption !== null) ||
    (question.type === QuestionType.SHORT_ANSWER && textAnswer.trim().length > 0) ||
    (question.type === QuestionType.MATCHING && Object.keys(matchAnswers).length === question.matchingPairs?.length) ||
    (question.type === QuestionType.SPEAKING && transcript.length > 0);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="mb-8">
        <div className="flex justify-between items-center text-sm text-slate-500 dark:text-slate-400 mb-2 font-medium">
          <span>Вопрос {currentQuestionIndex + 1} из {quiz.questions.length}</span>
          <span className="text-xs px-2 py-1 bg-slate-100 dark:bg-gray-800 rounded uppercase font-bold tracking-wider text-slate-600 dark:text-slate-400">
            {question.type === QuestionType.MATCHING ? "Сопоставление" : 
             question.type === QuestionType.SHORT_ANSWER ? "Краткий ответ" : 
             question.type === QuestionType.SPEAKING ? "Говорение" : "Тест"}
          </span>
        </div>
        
        <div className="h-3 bg-slate-200 dark:bg-gray-700 rounded-full overflow-hidden relative">
          <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-500 to-brand-400 rounded-full transition-all duration-700 ease-out shadow-lg"
            style={{ width: `${progress}%` }}
          >
             <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 animate-shimmer"></div>
          </div>
        </div>
        
        <style>{`
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          .animate-shimmer {
            animation: shimmer 2s infinite linear;
          }
        `}</style>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-700 p-6 sm:p-8 transition-colors duration-300">
        <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-6 leading-relaxed">
          {question.question}
        </h3>

        {question.type === QuestionType.MULTIPLE_CHOICE && renderMultipleChoice()}
        {question.type === QuestionType.SHORT_ANSWER && renderShortAnswer()}
        {question.type === QuestionType.MATCHING && renderMatching()}
        {question.type === QuestionType.SPEAKING && renderSpeaking()}

        {isAnswered && (
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-100 dark:border-blue-800 animate-fade-in opacity-0" style={{animation: 'fadeIn 0.5s forwards'}}>
            <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-1 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              Пояснение
            </h4>
            <p className="text-blue-700 dark:text-blue-200 text-sm leading-relaxed">
              {question.explanation}
            </p>
          </div>
        )}
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        <div className="mt-8 flex justify-end">
          {!isAnswered ? (
            <button
              onClick={handleCheck}
              disabled={!canCheck}
              className={`px-6 py-3 rounded-xl font-semibold transition-all transform ${
                canCheck 
                  ? 'bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-200 dark:shadow-none hover:-translate-y-0.5' 
                  : 'bg-slate-100 dark:bg-gray-700 text-slate-400 dark:text-gray-500 cursor-not-allowed'
              }`}
            >
              Проверить
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-6 py-3 rounded-xl font-semibold bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-200 dark:shadow-none flex items-center gap-2 transform hover:-translate-y-0.5 transition-all"
            >
              {currentQuestionIndex < quiz.questions.length - 1 ? 'Следующий вопрос' : 'Завершить тест'}
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { StudyView } from './components/StudyView';
import { QuizView } from './components/QuizView';
import { AuthView } from './components/AuthView';
import { ProfileView } from './components/ProfileView';
import { FormatSelection } from './components/FormatSelection';
import { ModeSelection } from './components/ModeSelection';
import { ResourceTypeSelector } from './components/ResourceTypeSelector';
import { analyzeTextMaterial, generateQuiz } from './services/geminiService';
import { authService } from './services/authService';
import { AppState, AnalysisResult, User, UploadedFile, PrepFormat, StudyMode, MaterialType, LinguisticFocus } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.AUTH);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Study Configuration State
  const [studyMode, setStudyMode] = useState<StudyMode>(StudyMode.MATERIAL_ANALYSIS);
  const [materialType, setMaterialType] = useState<MaterialType | undefined>(undefined);
  const [linguisticFocus, setLinguisticFocus] = useState<LinguisticFocus | undefined>(undefined);
  const [isChapterAnalysis, setIsChapterAnalysis] = useState<boolean>(false);
  const [selectedFormat, setSelectedFormat] = useState<PrepFormat>(PrepFormat.QUICK_REVIEW);
  const [selectedQuestionCount, setSelectedQuestionCount] = useState<number>(5);
  
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentFile, setCurrentFile] = useState<UploadedFile | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  
  // Restore session and theme on load
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      setAppState(AppState.MODE_SELECT);
    }

    // Check system preference or saved theme
    const savedTheme = localStorage.getItem('summa_theme');
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('summa_theme', newMode ? 'dark' : 'light');
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setAppState(AppState.MODE_SELECT);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setAppState(AppState.AUTH);
  };

  const handleModeSelect = (mode: StudyMode) => {
    setStudyMode(mode);
    // Reset sub-selections
    setMaterialType(undefined);
    setLinguisticFocus(undefined);
    setIsChapterAnalysis(false);
    setAppState(AppState.TYPE_SELECT);
  };

  const handleTypeSelect = (type: MaterialType, chapterAnalysis: boolean) => {
    setMaterialType(type);
    setIsChapterAnalysis(chapterAnalysis);
    setAppState(AppState.UPLOAD);
  };

  const handleLinguisticSelect = (focus: LinguisticFocus) => {
    setLinguisticFocus(focus);
    setAppState(AppState.UPLOAD);
  };

  const handleFileLoaded = (file: UploadedFile) => {
    setCurrentFile(file);
    setAppState(AppState.FORMAT_SELECT);
  };

  const handleFormatSelect = async (format: PrepFormat, questionCount: number) => {
    if (!currentFile) return;

    setSelectedFormat(format);
    setSelectedQuestionCount(questionCount);
    setAppState(AppState.PROCESSING);
    
    try {
      const result = await analyzeTextMaterial(
        currentFile.content, 
        currentFile.name, 
        format, 
        questionCount, 
        studyMode,
        materialType,
        linguisticFocus,
        isChapterAnalysis
      );
      setAnalysisResult(result);
      
      setAppState(AppState.DASHBOARD);
    } catch (error) {
      console.error(error);
      alert("Произошла ошибка при анализе файла. Попробуйте снова.");
      setAppState(AppState.UPLOAD);
    }
  };

  const handleRegenerateQuiz = async () => {
    if (!currentFile || !analysisResult) return;

    setAppState(AppState.PROCESSING);
    try {
      const newQuiz = await generateQuiz(
        currentFile.content,
        selectedFormat,
        selectedQuestionCount,
        studyMode,
        materialType,
        linguisticFocus
      );

      setAnalysisResult({
        ...analysisResult,
        quiz: newQuiz
      });
      setAppState(AppState.QUIZ);
    } catch (error) {
      console.error(error);
      alert("Не удалось создать новые вопросы. Попробуйте позже.");
      setAppState(AppState.DASHBOARD);
    }
  };

  const handleQuizFinish = (score: number, total: number) => {
    if (!currentUser || !analysisResult) return;
    
    const xpGained = score * 10;
    
    // Update User XP
    const updatedUser = { 
      ...currentUser, 
      xp: (currentUser.xp || 0) + xpGained 
    };
    
    authService.updateUser(updatedUser);
    setCurrentUser(updatedUser); // Update local state

    // Add to History
    authService.addHistory(currentUser.id, {
      id: analysisResult.id,
      fileName: analysisResult.fileName,
      date: analysisResult.timestamp,
      summaryTitle: analysisResult.summary.title,
      totalQuestions: total,
      quizScore: score,
      xpGained: xpGained,
      mode: studyMode
    });
  };

  // Calculate level for Header display
  const currentLevelInfo = currentUser ? authService.calculateLevel(currentUser.xp || 0) : null;

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900 text-slate-900 dark:text-slate-100 font-sans selection:bg-brand-100 selection:text-brand-900 dark:selection:bg-brand-900 dark:selection:text-brand-100 transition-colors duration-300">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-slate-200 dark:border-gray-800 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div 
                className="flex items-center gap-2 cursor-pointer" 
                onClick={() => currentUser && setAppState(AppState.MODE_SELECT)}
              >
                <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
                  S
                </div>
                <h1 className="text-xl font-bold text-brand-900 dark:text-white tracking-tight">Summa</h1>
              </div>
              
              <div className="flex items-center gap-4">
                {/* Dark Mode Toggle */}
                <button 
                  onClick={toggleTheme}
                  className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
                  title={isDarkMode ? "Светлая тема" : "Темная тема"}
                >
                  {isDarkMode ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                  )}
                </button>

                {currentUser && (
                   <div className="flex items-center gap-4">
                     <button 
                       onClick={() => setAppState(AppState.MODE_SELECT)}
                       className={`hidden sm:block text-sm font-medium transition-colors ${appState === AppState.MODE_SELECT || appState === AppState.TYPE_SELECT || appState === AppState.UPLOAD ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400'}`}
                     >
                       Обучение
                     </button>
                     <button 
                       onClick={() => setAppState(AppState.PROFILE)}
                       className={`text-sm font-medium transition-colors flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-gray-700 ${appState === AppState.PROFILE ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400'}`}
                     >
                       <div className="flex flex-col items-end text-xs leading-tight mr-1 hidden sm:flex">
                         <span className="font-bold text-slate-800 dark:text-slate-200">{currentUser.name}</span>
                         <span className="text-brand-600 dark:text-brand-400">{currentLevelInfo?.rank} (Ур.{currentLevelInfo?.level})</span>
                       </div>
                       <div className="w-8 h-8 bg-slate-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-lg border border-slate-200 dark:border-gray-700">
                         {currentUser.avatar || "🎓"}
                       </div>
                     </button>
                   </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {appState === AppState.AUTH && (
            <AuthView onLogin={handleLogin} />
          )}

          {appState === AppState.MODE_SELECT && (
            <ModeSelection onSelect={handleModeSelect} />
          )}

          {appState === AppState.TYPE_SELECT && (
            <ResourceTypeSelector 
              mode={studyMode} 
              onSelectMaterial={handleTypeSelect}
              onSelectLinguistic={handleLinguisticSelect}
              onBack={() => setAppState(AppState.MODE_SELECT)}
            />
          )}

          {appState === AppState.UPLOAD && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
              <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-4 text-center">
                {studyMode === StudyMode.VOCABULARY_PRACTICE ? 'Загрузка словаря' : 'Загрузка материалов'}
              </h2>
              <div className="text-slate-500 dark:text-slate-400 mb-8 text-center max-w-md flex flex-col gap-1">
                {studyMode === StudyMode.VOCABULARY_PRACTICE 
                  ? <span className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 rounded-full text-xs font-bold mx-auto mb-2 uppercase tracking-wider">
                      {linguisticFocus === LinguisticFocus.SPEAKING ? 'Режим Говорения' : 'Режим Лексики'}
                    </span>
                  : <span className="inline-block px-3 py-1 bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 rounded-full text-xs font-bold mx-auto mb-2 uppercase tracking-wider">
                      {materialType === MaterialType.BOOK ? 'Книга' : 
                       materialType === MaterialType.ARTICLE ? 'Статья' : 
                       materialType === MaterialType.LECTURE ? 'Лекция' : 'Билеты'}
                      {isChapterAnalysis && ' (По главам)'}
                    </span>
                }
                <p>
                  {studyMode === StudyMode.VOCABULARY_PRACTICE 
                    ? 'Загрузите список слов или текст на иностранном языке.'
                    : 'Загрузите файл для анализа и генерации тестов.'}
                </p>
              </div>
              
              <FileUpload onFileLoaded={handleFileLoaded} mode={studyMode} />
              
              <button 
                onClick={() => setAppState(AppState.TYPE_SELECT)} 
                className="mt-8 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-sm"
              >
                ← Назад к выбору типа
              </button>
            </div>
          )}

          {appState === AppState.FORMAT_SELECT && (
            <FormatSelection 
              onSelect={handleFormatSelect} 
              onBack={() => setAppState(AppState.UPLOAD)} 
            />
          )}

          {appState === AppState.PROCESSING && (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              <div className={`w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mb-6 ${studyMode === StudyMode.VOCABULARY_PRACTICE ? 'border-purple-500 border-t-purple-200 dark:border-purple-400 dark:border-t-purple-900' : 'border-brand-200 border-t-brand-600 dark:border-brand-900 dark:border-t-brand-500'}`}></div>
              <h3 className="text-xl font-semibold text-slate-800 dark:text-white">
                {studyMode === StudyMode.VOCABULARY_PRACTICE ? 'Генерируем упражнения...' : 'Анализируем материал...'}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mt-2">Создаем уникальные вопросы для вас</p>
            </div>
          )}

          {appState === AppState.DASHBOARD && analysisResult && (
            <StudyView 
              summary={analysisResult.summary} 
              onStartQuiz={() => setAppState(AppState.QUIZ)} 
            />
          )}

          {appState === AppState.QUIZ && analysisResult && (
            <QuizView 
              quiz={analysisResult.quiz} 
              onBack={() => setAppState(AppState.DASHBOARD)}
              onFinish={handleQuizFinish}
              onRegenerate={handleRegenerateQuiz}
            />
          )}

          {appState === AppState.PROFILE && currentUser && (
            <ProfileView 
              user={currentUser} 
              onUpdateUser={(u: User) => setCurrentUser(u)}
              onLogout={handleLogout} 
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
import React, { useState, useEffect } from 'react';
import { User, HistoryItem, AVAILABLE_AVATARS } from '../types';
import { authService } from '../services/authService';

interface ProfileViewProps {
  user: User;
  onUpdateUser: (user: User) => void;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateUser, onLogout }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatar || "🎓");
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setHistory(authService.getHistory(user.id));
  }, [user.id]);

  const handleSave = () => {
    const updatedUser = { ...user, name, avatar: selectedAvatar };
    authService.updateUser(updatedUser);
    onUpdateUser(updatedUser);
    setIsEditing(false);
  };

  const levelInfo = authService.calculateLevel(user.xp || 0);
  const nextLevelXp = levelInfo.nextLevelXp;
  const currentLevelXpStart = levelInfo.minXp;
  
  // Calculate percentage for progress bar
  let progressPercent = 100;
  if (nextLevelXp) {
    const levelRange = nextLevelXp - currentLevelXpStart;
    const userProgress = user.xp - currentLevelXpStart;
    progressPercent = Math.min(100, Math.max(0, (userProgress / levelRange) * 100));
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* User Info Card */}
        <div className="md:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 p-6 sticky top-6 transition-colors">
            
            {/* Avatar Section */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-24 h-24 bg-brand-50 dark:bg-brand-900/20 rounded-full flex items-center justify-center text-5xl border-4 border-white dark:border-gray-700 shadow-lg mb-4">
                {isEditing ? selectedAvatar : user.avatar}
              </div>
              
              {isEditing && (
                 <div className="grid grid-cols-4 gap-2 mb-4 p-3 bg-slate-50 dark:bg-gray-700 rounded-xl">
                    {AVAILABLE_AVATARS.map(av => (
                      <button 
                        key={av} 
                        onClick={() => setSelectedAvatar(av)}
                        className={`text-2xl p-2 rounded hover:bg-white dark:hover:bg-gray-600 hover:shadow-sm transition-all ${selectedAvatar === av ? 'bg-white dark:bg-gray-600 shadow-md scale-110' : 'opacity-70'}`}
                      >
                        {av}
                      </button>
                    ))}
                 </div>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Имя</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border dark:border-gray-600 rounded-lg text-center focus:ring-2 focus:ring-brand-500 outline-none dark:bg-gray-700 dark:text-white"
                />
                <div className="flex gap-2 pt-2">
                  <button onClick={handleSave} className="flex-1 bg-brand-600 text-white py-2 rounded-lg text-sm font-medium">Сохранить</button>
                  <button onClick={() => setIsEditing(false)} className="flex-1 bg-slate-100 dark:bg-gray-700 text-slate-600 dark:text-slate-300 py-2 rounded-lg text-sm font-medium">Отмена</button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{user.name}</h2>
                <div className="inline-block bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 px-3 py-1 rounded-full text-xs font-bold tracking-wide mt-2 mb-1">
                  {levelInfo.rank} • Уровень {levelInfo.level}
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">{user.email}</p>

                {/* XP Progress Bar */}
                <div className="mb-6 text-left">
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
                    <span>{user.xp} XP</span>
                    <span>{nextLevelXp ? `${nextLevelXp} XP` : 'MAX'}</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full transition-all duration-1000"
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 text-center">
                    {nextLevelXp ? `Ещё ${nextLevelXp - user.xp} XP до следующего уровня` : 'Максимальный уровень достигнут!'}
                  </p>
                </div>

                <button 
                  onClick={() => { setIsEditing(true); setName(user.name); setSelectedAvatar(user.avatar); }}
                  className="text-brand-600 dark:text-brand-400 text-sm font-medium hover:text-brand-800 dark:hover:text-brand-300 transition-colors"
                >
                  Редактировать профиль
                </button>
              </div>
            )}

            <hr className="border-slate-100 dark:border-gray-700 my-6" />
            
            <button 
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 py-3 rounded-xl transition-all text-sm font-medium"
            >
              <span>Выйти из аккаунта</span>
            </button>
          </div>
        </div>

        {/* History Feed */}
        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-xl font-bold text-slate-800 dark:text-white">История активности</h3>
             <div className="text-sm text-slate-500 dark:text-slate-400">Всего пройдено: {history.length}</div>
          </div>
          
          {history.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border-2 border-dashed border-slate-200 dark:border-gray-700">
              <div className="text-4xl mb-4">📝</div>
              <p className="text-slate-500 dark:text-slate-400 font-medium">История пуста</p>
              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Загрузите свой первый файл и начните обучение!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((item, idx) => (
                <div key={idx} className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-slate-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200 group">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-slate-800 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{item.summaryTitle}</h4>
                    <span className="text-xs text-slate-400 bg-slate-50 dark:bg-gray-700 px-2 py-1 rounded font-medium">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                    {item.fileName}
                  </p>
                  
                  <div className="flex items-center gap-4 text-sm border-t border-slate-50 dark:border-gray-700 pt-3">
                    {item.quizScore !== undefined && (
                       <div className={`flex items-center gap-1.5 font-medium ${item.quizScore / (item.totalQuestions || 1) > 0.7 ? 'text-green-600 dark:text-green-400' : 'text-orange-500 dark:text-orange-400'}`}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                          Результат: {item.quizScore} / {item.totalQuestions}
                       </div>
                    )}
                    {item.xpGained && (
                      <div className="flex items-center gap-1.5 text-brand-600 dark:text-brand-400 font-bold">
                        <span>⚡ +{item.xpGained} XP</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
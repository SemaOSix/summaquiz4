import React, { useState } from 'react';
import { authService } from '../services/authService';
import { User } from '../types';

interface AuthViewProps {
  onLogin: (user: User) => void;
}

type AuthStep = 'EMAIL' | 'CODE' | 'DETAILS';

export const AuthView: React.FC<AuthViewProps> = ({ onLogin }) => {
  const [step, setStep] = useState<AuthStep>('EMAIL');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Введите email');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await authService.sendVerificationCode(email);
      setStep('CODE');
      // Demo hint
      setTimeout(() => alert('Ваш код доступа: 1234'), 500);
    } catch (err) {
      setError('Ошибка отправки кода');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const isValid = await authService.verifyCode(email, code);
      if (!isValid) {
        throw new Error('Неверный код');
      }

      const exists = authService.checkUserExists(email);
      if (exists) {
        const user = authService.login(email);
        onLogin(user);
      } else {
        setStep('DETAILS');
      }
    } catch (err: any) {
      setError(err.message || 'Ошибка проверки');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      setError('Введите ваше имя');
      return;
    }
    try {
      const user = authService.register(name, email);
      onLogin(user);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-gray-700 w-full max-w-md transition-colors duration-300">
        <div className="text-center mb-8">
           <div className="w-16 h-16 bg-brand-600 rounded-2xl mx-auto flex items-center justify-center text-3xl text-white font-bold shadow-lg mb-4">S</div>
           <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
             Вход в Summa
           </h2>
           <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
             Умная платформа для учебы
           </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm mb-6 border border-red-100 dark:border-red-800 text-center">
            {error}
          </div>
        )}

        {step === 'EMAIL' && (
          <form onSubmit={handleSendCode} className="space-y-4 animate-fade-in">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                placeholder="student@university.ru"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-200 dark:shadow-none mt-2 disabled:opacity-70 flex justify-center items-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : 'Получить код'}
            </button>
             <p className="text-xs text-center text-slate-400 dark:text-slate-500 mt-4">
              Мы отправим проверочный код на вашу почту
            </p>
          </form>
        )}

        {step === 'CODE' && (
          <form onSubmit={handleVerifyCode} className="space-y-4 animate-fade-in">
             <div className="text-center mb-4">
               <p className="text-sm text-slate-600 dark:text-slate-300">Код отправлен на <span className="font-semibold text-slate-800 dark:text-white">{email}</span></p>
               <button type="button" onClick={() => setStep('EMAIL')} className="text-xs text-brand-600 hover:text-brand-500 mt-1">Изменить email</button>
             </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Код подтверждения</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all text-center text-2xl tracking-widest font-mono"
                placeholder="0000"
                maxLength={4}
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-200 dark:shadow-none mt-2 disabled:opacity-70 flex justify-center items-center"
            >
               {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : 'Войти'}
            </button>
          </form>
        )}

        {step === 'DETAILS' && (
          <form onSubmit={handleRegister} className="space-y-4 animate-fade-in">
            <div className="text-center mb-2">
               <p className="text-sm text-slate-600 dark:text-slate-300">Добро пожаловать! Как к вам обращаться?</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Имя</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                placeholder="Иван Иванов"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-200 dark:shadow-none mt-2"
            >
              Завершить регистрацию
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
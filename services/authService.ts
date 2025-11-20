import { User, HistoryItem, LEVEL_SYSTEM, LevelInfo } from '../types';

const USERS_KEY = 'summa_users';
const SESSION_KEY = 'summa_session';
const HISTORY_KEY = 'summa_history_';

export const authService = {
  // Mock sending code
  sendVerificationCode: async (email: string): Promise<boolean> => {
    // In a real app, this would call an API.
    // Here we simulate a delay.
    await new Promise(resolve => setTimeout(resolve, 1000));
    return true; 
  },

  verifyCode: async (email: string, code: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    // Accept '0000' or '1234' as valid codes for demo
    return code === '0000' || code === '1234';
  },

  checkUserExists: (email: string): boolean => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.some((u: User) => u.email === email);
  },

  register: (name: string, email: string): User => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const existing = users.find((u: User) => u.email === email);
    if (existing) return existing; // Should theoretically not happen if flow is correct, but safe to return

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      joinedDate: new Date().toISOString(),
      xp: 0,
      avatar: "🎓"
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    return newUser;
  },

  login: (email: string): User => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find((u: User) => u.email === email);
    if (!user) throw new Error('Пользователь не найден');

    // Legacy support for users without XP/Avatar created before update
    if (user.xp === undefined) user.xp = 0;
    if (!user.avatar) user.avatar = "🎓";

    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    const user = JSON.parse(stored);
    
    // Migration for existing session
    if (user.xp === undefined) user.xp = 0;
    if (!user.avatar) user.avatar = "🎓";
    
    return user;
  },

  updateUser: (updatedUser: User) => {
     const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
     const index = users.findIndex((u: User) => u.id === updatedUser.id);
     if (index !== -1) {
       users[index] = updatedUser;
       localStorage.setItem(USERS_KEY, JSON.stringify(users));
       localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
     }
  },

  calculateLevel: (xp: number): LevelInfo => {
    for (let i = LEVEL_SYSTEM.length - 1; i >= 0; i--) {
      if (xp >= LEVEL_SYSTEM[i].minXp) {
        return LEVEL_SYSTEM[i];
      }
    }
    return LEVEL_SYSTEM[0];
  },

  // History Methods
  addHistory: (userId: string, item: HistoryItem) => {
    const key = HISTORY_KEY + userId;
    const history = JSON.parse(localStorage.getItem(key) || '[]');
    history.unshift(item); // Add to top
    localStorage.setItem(key, JSON.stringify(history));
  },

  getHistory: (userId: string): HistoryItem[] => {
    const key = HISTORY_KEY + userId;
    return JSON.parse(localStorage.getItem(key) || '[]');
  }
};
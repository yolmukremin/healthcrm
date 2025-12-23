// LocalStorage utility functions for data persistence

export const storage = {
  get: <T>(key: string, defaultValue: T): T => {
    if (typeof window === 'undefined') return defaultValue;
    
    try {
      const item = localStorage.getItem(key);
      if (item === null) return defaultValue;
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`Error reading from localStorage key "${key}":`, error);
      return defaultValue;
    }
  },

  set: <T>(key: string, value: T): void => {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to localStorage key "${key}":`, error);
    }
  },

  remove: (key: string): void => {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  },

  clear: (): void => {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }
};

// Storage keys
export const STORAGE_KEYS = {
  LEADS: 'healthtour_leads',
  USERS: 'healthtour_users',
  PARTNERS: 'healthtour_partners',
  STATUS_STAGES: 'healthtour_status_stages',
  EDUCATION: 'healthtour_education',
  EXPENSES: 'healthtour_expenses',
  HR_REQUESTS: 'healthtour_hr_requests',
  LOGISTICS: 'healthtour_logistics',
  THEME: 'theme',
  LANGUAGE: 'language'
} as const;


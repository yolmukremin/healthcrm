
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { translations } from '../translations';
import { Language } from '../types';
import { storage, STORAGE_KEYS } from '../utils/storage';

type TranslationKey = keyof typeof translations['en'];

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    return storage.get<Language>(STORAGE_KEYS.LANGUAGE, 'en');
  });

  useEffect(() => {
    storage.set(STORAGE_KEYS.LANGUAGE, language);
  }, [language]);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
  };

  const t = (key: TranslationKey): string => {
    // Safeguard: Check if the language dictionary exists before accessing keys
    const dict = translations[language as keyof typeof translations];
    if (dict && dict[key]) {
      return dict[key];
    }
    // Fallback to English, then to the key itself
    return (translations['en'] as any)[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

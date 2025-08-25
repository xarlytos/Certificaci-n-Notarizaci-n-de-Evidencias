import { createContext, useContext, ReactNode } from 'react';
import { initReactI18next } from 'react-i18next';
import i18n from 'i18next';
import esTranslations from '@/locales/es/common.json';
import enTranslations from '@/locales/en/common.json';
import { storage } from '@/lib/storage';

const LANGUAGE_KEY = 'language';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      es: {
        translation: esTranslations,
      },
      en: {
        translation: enTranslations,
      },
    },
    lng: storage.get(LANGUAGE_KEY) || 'es',
    fallbackLng: 'es',
    interpolation: {
      escapeValue: false,
    },
  });

i18n.on('languageChanged', (lng) => {
  storage.set(LANGUAGE_KEY, lng);
});

interface I18nContextValue {
  currentLanguage: string;
  changeLanguage: (language: string) => void;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

interface I18nProviderProps {
  children: ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps) {
  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language);
  };

  const value = {
    currentLanguage: i18n.language,
    changeLanguage,
  };

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18nContext() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18nContext must be used within an I18nProvider');
  }
  return context;
}
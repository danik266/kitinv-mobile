import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

import ru from './locales/ru.json';
import kz from './locales/kz.json';

const LANGUAGE_KEY = '@samga_language';

const resources = {
  ru: { translation: ru },
  kz: { translation: kz }
};

const languageDetector: any = {
  type: 'languageDetector',
  async: true,
  detect: async (callback: (lang: string) => void) => {
    try {
      const storedLang = await AsyncStorage.getItem(LANGUAGE_KEY);
      if (storedLang) {
        callback(storedLang);
        return;
      }
    } catch (error) {
      if (__DEV__) {
        console.warn('Error reading language', error);
      }
    }
    callback('ru'); // Default language
  },
  init: () => {},
  cacheUserLanguage: async (language: string) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_KEY, language);
    } catch (error) {
      if (__DEV__) {
        console.warn('Error saving language', error);
      }
    }
  }
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'ru',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;

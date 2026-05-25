import { Platform } from 'react-native';
import { Audio } from 'expo-av';
import { TranslationLanguage } from '@/data/translationPhrases';
import { getDemoSpeechPhrase, getSpeechLocale } from '@/lib/translationResolver';

export type SpeechInputStatus = 'available' | 'permission-denied' | 'unavailable';

export interface SpeechInputResult {
  text: string;
  locale: string;
  isMock: boolean;
}

export const SpeechInputService = {
  async getStatus(): Promise<SpeechInputStatus> {
    if (Platform.OS === 'web') {
      return 'unavailable';
    }

    try {
      const permission = await Audio.getPermissionsAsync();
      if (permission.granted || permission.canAskAgain) {
        return 'available';
      }
      return 'permission-denied';
    } catch {
      return 'unavailable';
    }
  },

  async requestPermission(): Promise<SpeechInputStatus> {
    if (Platform.OS === 'web') {
      return 'unavailable';
    }

    try {
      const permission = await Audio.requestPermissionsAsync();
      return permission.granted ? 'available' : 'permission-denied';
    } catch {
      return 'unavailable';
    }
  },

  async listenDemo(language: TranslationLanguage): Promise<SpeechInputResult> {
    const phrase = getDemoSpeechPhrase(language);

    await new Promise((resolve) => setTimeout(resolve, 900));

    return {
      text: phrase?.text ?? '',
      locale: getSpeechLocale(language),
      isMock: true,
    };
  },
};

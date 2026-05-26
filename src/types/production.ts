export type AppLanguage = 'ru' | 'kz';

export type PhraseCategory =
  | 'greeting'
  | 'procedure'
  | 'accessibility'
  | 'instructions';

export type PhraseSource = 'seed' | 'admin';

export interface LocalizedText {
  ru: string;
  kz: string;
}

export interface PhraseRecord {
  id: string;
  language: AppLanguage;
  text: string;
  category: PhraseCategory;
  source: PhraseSource;
  mediaId?: string;
  videoPath?: string;
  gestureKey?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AppSettings {
  language: AppLanguage;
  highContrast: boolean;
  fontScale: number;
  visualFeedback: boolean;
}

export interface UsageStatistics {
  speechStarts: number;
  languageUsage: Record<AppLanguage, number>;
  phraseUsage: Record<string, number>;
  votingInstructionsOpened: number;
  navigationMapOpened: number;
  adminPhraseCreates: number;
  updatedAt: string;
}

export interface StorageLike {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export type SpeechRecognitionState = 'idle' | 'listening' | 'processing' | 'error';

export interface SpeechRecognitionResult {
  text: string;
  language: AppLanguage;
  isMock: boolean;
}

export type VisualTranslationResult =
  | {
      type: 'video';
      text: string;
      phrase?: PhraseRecord;
      videoPath: string;
      title: string;
      description: string;
    }
  | {
      type: 'avatar';
      text: string;
      phrase?: PhraseRecord;
      gestureKey: string;
      title: string;
      description: string;
    }
  | {
      type: 'fallback';
      text: string;
      phrase?: PhraseRecord;
      pictogram: string;
      title: string;
      description: string;
    };

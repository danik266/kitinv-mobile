import { Platform } from 'react-native';
import type { ExpoSpeechRecognitionErrorEvent } from 'expo-speech-recognition';

import { PhraseRepository } from '@/repositories/PhraseRepository';
import { AppLanguage, SpeechRecognitionResult } from '@/types/production';

export type SpeechAvailability = 'available' | 'permission-denied' | 'unavailable';

export interface SpeechRecognitionService {
  requestPermission(): Promise<SpeechAvailability>;
  start(language: AppLanguage): Promise<void>;
  stop(language: AppLanguage): Promise<SpeechRecognitionResult>;
}

type ListenerSubscription = {
  remove(): void;
};

type NativeSpeechModule = {
  isRecognitionAvailable(): boolean;
  requestPermissionsAsync(): Promise<{ granted: boolean }>;
  start(options: {
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
    continuous: boolean;
    addsPunctuation: boolean;
    contextualStrings: string[];
  }): void;
  stop(): void;
  abort(): void;
  addListener(
    eventName: 'result' | 'error' | 'nomatch' | 'end',
    listener: (event: never) => void,
  ): ListenerSubscription;
};

type PendingStop = {
  language: AppLanguage;
  resolve: (result: SpeechRecognitionResult) => void;
  reject: (error: Error) => void;
  timeout: ReturnType<typeof setTimeout>;
};

const SPEECH_LOCALES: Record<AppLanguage, string> = {
  ru: 'ru-RU',
  kz: 'kk-KZ',
};

let cachedSpeechModule: NativeSpeechModule | null | undefined;

export class NativeSpeechRecognitionService implements SpeechRecognitionService {
  private subscriptions: ListenerSubscription[] = [];
  private pendingStop: PendingStop | null = null;
  private latestTranscript = '';
  private finalTranscript = '';
  private activeLanguage: AppLanguage | null = null;

  async requestPermission(): Promise<SpeechAvailability> {
    try {
      const speechModule = await getSpeechModule();
      if (!speechModule) {
        return 'unavailable';
      }
      if (Platform.OS === 'web' && !speechModule.isRecognitionAvailable()) {
        return 'unavailable';
      }
      if (!speechModule.isRecognitionAvailable()) {
        return 'unavailable';
      }

      const permission = await speechModule.requestPermissionsAsync();
      return permission.granted ? 'available' : 'permission-denied';
    } catch {
      return 'unavailable';
    }
  }

  async start(language: AppLanguage): Promise<void> {
    const permission = await this.requestPermission();
    if (permission !== 'available') {
      throw new Error(permission);
    }

    if (this.activeLanguage) {
      this.abortCurrentSession();
    }

    const speechModule = await getSpeechModule();
    if (!speechModule) {
      throw new Error('native-build-required');
    }

    this.latestTranscript = '';
    this.finalTranscript = '';
    this.activeLanguage = language;
    this.bindListeners(speechModule);

    try {
      speechModule.start({
        lang: SPEECH_LOCALES[language],
        interimResults: true,
        maxAlternatives: 1,
        continuous: false,
        addsPunctuation: true,
        contextualStrings:
          language === 'ru'
            ? ['выборы', 'избирательный участок', 'бюллетень', 'кабина', 'удостоверение']
            : ['сайлау', 'сайлау учаскесі', 'бюллетень', 'кабина', 'жеке куәлік'],
      });
    } catch (error) {
      this.cleanup();
      throw normalizeSpeechError(error);
    }
  }

  async stop(language: AppLanguage): Promise<SpeechRecognitionResult> {
    if (!this.activeLanguage) {
      throw new Error('not-recording');
    }

    const speechModule = await getSpeechModule();
    if (!speechModule) {
      this.cleanup();
      throw new Error('native-build-required');
    }

    if (Platform.OS === 'web' && !speechModule.isRecognitionAvailable()) {
      this.cleanup();
      throw new Error('unavailable');
    }

    return new Promise((resolve, reject) => {
      this.pendingStop = {
        language,
        resolve,
        reject,
        timeout: setTimeout(() => {
          this.finishWithTranscript();
        }, 5000),
      };

      try {
        speechModule.stop();
      } catch (error) {
        this.finishWithError(normalizeSpeechError(error));
      }
    });
  }

  private bindListeners(speechModule: NativeSpeechModule) {
    this.cleanupSubscriptions();

    this.subscriptions = [
      speechModule.addListener('result', (event: { results: { transcript: string }[]; isFinal: boolean }) => {
        const transcript = event.results[0]?.transcript?.trim();
        if (!transcript) return;
        this.latestTranscript = transcript;
        if (event.isFinal) {
          this.finalTranscript = transcript;
          this.finishWithTranscript();
        }
      }),
      speechModule.addListener('error', (event: ExpoSpeechRecognitionErrorEvent) => {
        this.finishWithError(mapNativeSpeechError(event));
      }),
      speechModule.addListener('nomatch', () => {
        this.finishWithError(new Error('no-speech'));
      }),
      speechModule.addListener('end', () => {
        this.finishWithTranscript();
      }),
    ];
  }

  private finishWithTranscript() {
    if (!this.pendingStop) return;

    const pending = this.pendingStop;
    const text = (this.finalTranscript || this.latestTranscript).trim();
    this.cleanup();

    if (!text) {
      pending.reject(new Error('no-speech'));
      return;
    }

    pending.resolve({
      text,
      language: pending.language,
      isMock: false,
    });
  }

  private finishWithError(error: Error) {
    const pending = this.pendingStop;
    this.cleanup();
    if (pending) {
      pending.reject(error);
    }
  }

  private abortCurrentSession() {
    try {
      cachedSpeechModule?.abort();
    } catch {
      // The native recognizer may already be inactive.
    } finally {
      this.cleanup();
    }
  }

  private cleanup() {
    if (this.pendingStop) {
      clearTimeout(this.pendingStop.timeout);
    }
    this.pendingStop = null;
    this.activeLanguage = null;
    this.cleanupSubscriptions();
  }

  private cleanupSubscriptions() {
    this.subscriptions.forEach((subscription) => subscription.remove());
    this.subscriptions = [];
  }
}

export class ExpoMockSpeechRecognitionService implements SpeechRecognitionService {
  constructor(private readonly phraseRepository: PhraseRepository) {}

  async requestPermission(): Promise<SpeechAvailability> {
    return 'available';
  }

  async start(): Promise<void> {}

  async stop(language: AppLanguage): Promise<SpeechRecognitionResult> {
    const phrases = await this.phraseRepository.list({ language });
    await new Promise((resolve) => setTimeout(resolve, 350));
    return {
      text: phrases[0]?.text ?? '',
      language,
      isMock: true,
    };
  }
}

function mapNativeSpeechError(event: ExpoSpeechRecognitionErrorEvent) {
  if (event.error === 'not-allowed') return new Error('permission-denied');
  if (event.error === 'language-not-supported') return new Error('language-not-supported');
  if (event.error === 'no-speech' || event.error === 'speech-timeout') return new Error('no-speech');
  if (event.error === 'service-not-allowed') return new Error('unavailable');
  if (event.error === 'busy') return new Error('busy');
  return new Error(event.error || event.message || 'unavailable');
}

function normalizeSpeechError(error: unknown) {
  if (error instanceof Error) return error;
  return new Error('unavailable');
}

async function getSpeechModule() {
  if (cachedSpeechModule !== undefined) {
    return cachedSpeechModule;
  }

  if (Platform.OS === 'ios') {
    cachedSpeechModule = null;
    return cachedSpeechModule;
  }

  try {
    const speechRecognition = await import('expo-speech-recognition');
    cachedSpeechModule = speechRecognition.ExpoSpeechRecognitionModule as NativeSpeechModule;
  } catch {
    cachedSpeechModule = null;
  }

  return cachedSpeechModule;
}

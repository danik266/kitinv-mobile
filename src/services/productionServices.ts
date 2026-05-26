import { PhraseRepository } from '@/repositories/PhraseRepository';
import { SettingsRepository } from '@/repositories/SettingsRepository';
import { asyncStorage } from '@/services/storage/asyncStorage';
import { StatisticsService } from '@/services/statistics/StatisticsService';
import { TranslationService } from '@/services/translation/TranslationService';
import { NativeSpeechRecognitionService } from '@/services/speech/SpeechRecognitionService';
import { SyncService } from '@/services/sync/SyncService';

export const phraseRepository = new PhraseRepository(asyncStorage);
export const settingsRepository = new SettingsRepository(asyncStorage);
export const statisticsService = new StatisticsService(asyncStorage);
export const translationService = new TranslationService(phraseRepository);
export const speechRecognitionService = new NativeSpeechRecognitionService();
export const syncService = new SyncService();

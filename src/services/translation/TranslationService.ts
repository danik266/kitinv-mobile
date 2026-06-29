import { PhraseRepository } from '@/repositories/PhraseRepository';
import { MediaService } from '@/services/media/MediaService';
import { AppLanguage, PhraseRecord, VisualTranslationResult } from '@/types/production';

export class TranslationService {
  constructor(
    private readonly phraseRepository: PhraseRepository,
    private readonly mediaService = new MediaService(),
  ) {}

  async translateText(language: AppLanguage, text: string): Promise<VisualTranslationResult> {
    const phrase = await this.phraseRepository.findMatch(language, text);
    return this.translatePhrase(phrase, text);
  }

  translatePhrase(phrase: PhraseRecord | null, fallbackText?: string): VisualTranslationResult {
    const text = fallbackText?.trim() || phrase?.text || '';
    if (phrase) {
      const videoPath = this.mediaService.getVideoPath(phrase);
      if (videoPath) {
        return {
          type: 'video',
          phrase,
          text,
          videoPath,
          title: 'Видео жеста',
          description: 'Для этой фразы подключено готовое видео жестового языка.',
        };
      }

      const gestureKey = this.mediaService.getGestureKey(phrase);
      if (gestureKey) {
        return {
          type: 'avatar',
          phrase,
          text,
          gestureKey,
          title: 'Жест рукой',
          description: 'Приложение показывает фразу через 3D-руку.',
        };
      }
    }

    if (text) {
      return {
        type: 'avatar',
        phrase: phrase ?? undefined,
        text,
        gestureKey: 'dactyl-text-sequence',
        title: phrase ? 'Жестовая фраза' : 'Речь показана жестами',
        description: '3D-рука показывает распознанный текст по буквам и пробелам.',
      };
    }

    return {
      type: 'fallback',
      phrase: phrase ?? undefined,
      text,
      pictogram: getPictogram(phrase?.category),
      title: phrase ? 'Текст фразы' : 'Фраза не найдена',
      description: phrase
        ? 'Для этой фразы пока не подключены жесты или видео.'
        : 'Распознанный текст показан без сохранения.',
    };
  }
}

function getPictogram(category?: PhraseRecord['category']) {
  switch (category) {
    case 'procedure':
      return 'checkmark.seal.fill';
    case 'accessibility':
      return 'figure.roll';
    case 'instructions':
      return 'list.bullet.rectangle.portrait.fill';
    case 'greeting':
    default:
      return 'hand.wave.fill';
  }
}

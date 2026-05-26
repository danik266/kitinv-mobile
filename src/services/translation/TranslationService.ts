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
    const text = phrase?.text ?? fallbackText?.trim() ?? '';
    if (phrase) {
      const videoPath = this.mediaService.getVideoPath(phrase);
      if (videoPath) {
        return {
          type: 'video',
          phrase,
          text,
          videoPath,
          title: 'Sign language video',
          description: 'A configured sign-language video is ready for this phrase.',
        };
      }

      const gestureKey = this.mediaService.getGestureKey(phrase);
      if (gestureKey) {
        return {
          type: 'avatar',
          phrase,
          text,
          gestureKey,
          title: 'Visual avatar fallback',
          description: 'The app shows a visual hand/avatar fallback until verified phrase video is connected.',
        };
      }
    }

    return {
      type: 'fallback',
      phrase: phrase ?? undefined,
      text,
      pictogram: getPictogram(phrase?.category),
      title: phrase ? 'Large text prompt' : 'No prepared match',
      description: phrase
        ? 'No media is connected for this phrase yet.'
        : 'Recognized text is shown without storing it. Add a prepared phrase or media for full sign translation.',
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

import {
  phraseCategories,
  PhraseCategory,
  TranslationLanguage,
  TranslationPhrase,
  translationPhrases,
} from '@/data/translationPhrases';

export type VisualTranslation =
  | {
      type: 'video';
      phrase: TranslationPhrase;
      text: string;
      gestureKey?: string;
      videoAsset: number;
      title: string;
      description: string;
    }
  | {
      type: 'avatar';
      phrase?: TranslationPhrase;
      text: string;
      gestureKey: string;
      title: string;
      description: string;
    }
  | {
      type: 'fallback';
      phrase?: TranslationPhrase;
      text: string;
      title: string;
      description: string;
      pictogram: string;
    };

export function getPhrasesByLanguage(language: TranslationLanguage) {
  return translationPhrases.filter((phrase) => phrase.language === language);
}

export function filterPhrases(
  language: TranslationLanguage,
  search: string,
  category: PhraseCategory | 'Все' = 'Все',
) {
  const query = normalizeText(search);

  return getPhrasesByLanguage(language).filter((phrase) => {
    const matchesCategory = category === 'Все' || phrase.category === category;
    const matchesSearch = query.length === 0 || normalizeText(phrase.text).includes(query);
    return matchesCategory && matchesSearch;
  });
}

export function findPhraseByText(language: TranslationLanguage, text: string) {
  const normalized = normalizeText(text);
  return getPhrasesByLanguage(language).find((phrase) => normalizeText(phrase.text) === normalized);
}

export function resolveVisualTranslation(language: TranslationLanguage, text: string): VisualTranslation {
  const phrase = findPhraseByText(language, text);
  const safeText = text.trim();

  if (phrase?.videoAsset) {
    return {
      type: 'video',
      phrase,
      text: phrase.text,
      gestureKey: phrase.gestureKey,
      videoAsset: phrase.videoAsset,
      title: 'Видео жеста',
      description: 'Локальный видеофайл готов к показу.',
    };
  }

  if (phrase?.gestureKey) {
    return {
      type: 'avatar',
      phrase,
      text: phrase.text,
      gestureKey: phrase.gestureKey,
      title: 'Дактильный перевод',
      description: 'Рука показывает фразу по буквам. Подключите проверенное видео, когда будет готов настоящий фразовый жест.',
    };
  }

  return {
    type: 'fallback',
    phrase,
    text: phrase?.text ?? safeText,
    title: phrase ? 'Текстовая подсказка' : 'Нет готового жеста',
    description: phrase
      ? 'Для этой фразы пока нет видео или 3D жеста.'
      : 'Фраза будет показана крупным текстом. Добавьте gestureKey или videoAsset для визуального жеста.',
    pictogram: getFallbackPictogram(phrase?.category),
  };
}

export function getLanguageLabel(language: TranslationLanguage) {
  return language === 'ru' ? 'Русский' : 'Қазақша';
}

export function getSpeechLocale(language: TranslationLanguage) {
  return language === 'ru' ? 'ru-RU' : 'kk-KZ';
}

export function getDemoSpeechPhrase(language: TranslationLanguage) {
  const phrases = getPhrasesByLanguage(language);
  return phrases.find((phrase) => phrase.gestureKey === 'greeting_hello') ?? phrases[0];
}

export { phraseCategories };

function normalizeText(text: string) {
  return text
    .trim()
    .toLocaleLowerCase()
    .replace(/[.,!?;:]+$/g, '')
    .replace(/\s+/g, ' ');
}

function getFallbackPictogram(category?: PhraseCategory) {
  switch (category) {
    case 'Документы':
      return 'doc.text.fill';
    case 'Голосование':
      return 'checkmark.seal.fill';
    case 'Правила':
      return 'exclamationmark.shield.fill';
    case 'Доступность':
      return 'figure.roll';
    case 'Навигация':
      return 'arrow.turn.up.right';
    case 'Приветствие':
    default:
      return 'hand.wave.fill';
  }
}

import { phraseCategoryOrder, seedPhrases } from '@/data/productionPhrases';
import { AppLanguage, PhraseCategory, PhraseRecord, StorageLike } from '@/types/production';

const FAVORITES_KEY = '@vsl_favorite_phrases';

export interface PhraseSearchOptions {
  language: AppLanguage;
  query?: string;
  category?: PhraseCategory | 'all';
  favoritesOnly?: boolean;
}

export class PhraseRepository {
  constructor(private readonly storage: StorageLike) {}

  async list(options: PhraseSearchOptions): Promise<PhraseRecord[]> {
    const favorites = await this.getFavoriteIds();
    const query = normalize(options.query ?? '');
    const favoriteSet = new Set(favorites);

    return seedPhrases
      .filter((phrase) => phrase.language === options.language)
      .filter((phrase) => !options.category || options.category === 'all' || phrase.category === options.category)
      .filter((phrase) => !options.favoritesOnly || favoriteSet.has(phrase.id))
      .filter((phrase) => query.length === 0 || normalize(phrase.text).includes(query))
      .sort((a, b) => {
        const categoryDelta = phraseCategoryOrder.indexOf(a.category) - phraseCategoryOrder.indexOf(b.category);
        return categoryDelta || a.text.localeCompare(b.text);
      });
  }

  async findById(id: string): Promise<PhraseRecord | null> {
    return seedPhrases.find((phrase) => phrase.id === id) ?? null;
  }

  async findMatch(language: AppLanguage, text: string): Promise<PhraseRecord | null> {
    const normalized = normalize(text);
    const phrases = await this.list({ language });
    return phrases.find((phrase) => normalize(phrase.text) === normalized) ?? null;
  }

  async getFavoriteIds(): Promise<string[]> {
    return readJson<string[]>(this.storage, FAVORITES_KEY, []);
  }

  async isFavorite(id: string): Promise<boolean> {
    const ids = await this.getFavoriteIds();
    return ids.includes(id);
  }

  async toggleFavorite(id: string): Promise<boolean> {
    const ids = await this.getFavoriteIds();
    const exists = ids.includes(id);
    const next = exists ? ids.filter((value) => value !== id) : [...ids, id];
    await this.storage.setItem(FAVORITES_KEY, JSON.stringify(next));
    return !exists;
  }

}

export function normalize(text: string) {
  return text
    .trim()
    .toLocaleLowerCase()
    .replace(/[.,!?;:]+$/g, '')
    .replace(/\s+/g, ' ');
}

async function readJson<T>(storage: StorageLike, key: string, fallback: T): Promise<T> {
  const raw = await storage.getItem(key);
  if (!raw) {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

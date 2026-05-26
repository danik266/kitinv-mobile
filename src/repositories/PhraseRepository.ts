import { phraseCategoryOrder, seedPhrases } from '@/data/productionPhrases';
import { AppLanguage, PhraseCategory, PhraseRecord, StorageLike } from '@/types/production';

const ADMIN_PHRASES_KEY = '@vsl_admin_phrases';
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
    const [adminPhrases, favorites] = await Promise.all([
      this.getAdminPhrases(),
      this.getFavoriteIds(),
    ]);
    const query = normalize(options.query ?? '');
    const favoriteSet = new Set(favorites);

    return [...seedPhrases, ...adminPhrases]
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
    const adminPhrases = await this.getAdminPhrases();
    return [...seedPhrases, ...adminPhrases].find((phrase) => phrase.id === id) ?? null;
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

  async create(input: Omit<PhraseRecord, 'id' | 'source' | 'createdAt' | 'updatedAt'>): Promise<PhraseRecord> {
    const now = new Date().toISOString();
    const phrase: PhraseRecord = {
      ...input,
      id: `admin-${input.language}-${Date.now()}`,
      source: 'admin',
      createdAt: now,
      updatedAt: now,
    };
    const phrases = await this.getAdminPhrases();
    await this.saveAdminPhrases([...phrases, phrase]);
    return phrase;
  }

  async update(id: string, patch: Partial<Omit<PhraseRecord, 'id' | 'source' | 'createdAt'>>): Promise<PhraseRecord> {
    const phrases = await this.getAdminPhrases();
    const index = phrases.findIndex((phrase) => phrase.id === id);
    if (index < 0) {
      throw new Error('Only admin-created phrases can be edited.');
    }
    const next: PhraseRecord = {
      ...phrases[index],
      ...patch,
      source: 'admin',
      updatedAt: new Date().toISOString(),
    };
    phrases[index] = next;
    await this.saveAdminPhrases(phrases);
    return next;
  }

  async delete(id: string): Promise<void> {
    const phrases = await this.getAdminPhrases();
    await this.saveAdminPhrases(phrases.filter((phrase) => phrase.id !== id));
    const favorites = await this.getFavoriteIds();
    if (favorites.includes(id)) {
      await this.storage.setItem(FAVORITES_KEY, JSON.stringify(favorites.filter((value) => value !== id)));
    }
  }

  private async getAdminPhrases(): Promise<PhraseRecord[]> {
    return readJson<PhraseRecord[]>(this.storage, ADMIN_PHRASES_KEY, []);
  }

  private async saveAdminPhrases(phrases: PhraseRecord[]) {
    await this.storage.setItem(ADMIN_PHRASES_KEY, JSON.stringify(phrases));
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

import { AppLanguage, AppSettings, StorageLike } from '@/types/production';

const SETTINGS_KEY = '@vsl_settings';

export const defaultSettings: AppSettings = {
  language: 'ru',
  highContrast: false,
  fontScale: 1,
  visualFeedback: true,
};

export class SettingsRepository {
  constructor(private readonly storage: StorageLike) {}

  async get(): Promise<AppSettings> {
    const raw = await this.storage.getItem(SETTINGS_KEY);
    if (!raw) {
      return defaultSettings;
    }
    try {
      return { ...defaultSettings, ...JSON.parse(raw) };
    } catch {
      return defaultSettings;
    }
  }

  async update(patch: Partial<AppSettings>): Promise<AppSettings> {
    const current = await this.get();
    const next = {
      ...current,
      ...patch,
      language: sanitizeLanguage(patch.language ?? current.language),
      fontScale: sanitizeFontScale(patch.fontScale ?? current.fontScale),
    };
    await this.storage.setItem(SETTINGS_KEY, JSON.stringify(next));
    return next;
  }
}

function sanitizeLanguage(language: AppLanguage): AppLanguage {
  return language === 'kz' ? 'kz' : 'ru';
}

function sanitizeFontScale(value: number) {
  return Math.min(1.5, Math.max(1, Number.isFinite(value) ? value : 1));
}

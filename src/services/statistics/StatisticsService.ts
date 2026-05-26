import { AppLanguage, StorageLike, UsageStatistics } from '@/types/production';

const STATISTICS_KEY = '@vsl_statistics';

export const emptyStatistics = (): UsageStatistics => ({
  speechStarts: 0,
  languageUsage: { ru: 0, kz: 0 },
  phraseUsage: {},
  votingInstructionsOpened: 0,
  navigationMapOpened: 0,
  adminPhraseCreates: 0,
  updatedAt: new Date().toISOString(),
});

export class StatisticsService {
  constructor(private readonly storage: StorageLike) {}

  async get(): Promise<UsageStatistics> {
    const raw = await this.storage.getItem(STATISTICS_KEY);
    if (!raw) {
      return emptyStatistics();
    }
    try {
      return { ...emptyStatistics(), ...JSON.parse(raw) };
    } catch {
      return emptyStatistics();
    }
  }

  async incrementSpeechStarted() {
    await this.update((stats) => {
      stats.speechStarts += 1;
    });
  }

  async incrementLanguage(language: AppLanguage) {
    await this.update((stats) => {
      stats.languageUsage[language] = (stats.languageUsage[language] ?? 0) + 1;
    });
  }

  async incrementPhraseUsed(phraseId: string) {
    await this.update((stats) => {
      stats.phraseUsage[phraseId] = (stats.phraseUsage[phraseId] ?? 0) + 1;
    });
  }

  async incrementVotingInstructionsOpened() {
    await this.update((stats) => {
      stats.votingInstructionsOpened += 1;
    });
  }

  async incrementNavigationMapOpened() {
    await this.update((stats) => {
      stats.navigationMapOpened += 1;
    });
  }

  async incrementAdminPhraseCreated() {
    await this.update((stats) => {
      stats.adminPhraseCreates += 1;
    });
  }

  async reset() {
    await this.storage.setItem(STATISTICS_KEY, JSON.stringify(emptyStatistics()));
  }

  private async update(mutator: (stats: UsageStatistics) => void) {
    const stats = await this.get();
    mutator(stats);
    stats.updatedAt = new Date().toISOString();
    await this.storage.setItem(STATISTICS_KEY, JSON.stringify(stats));
  }
}

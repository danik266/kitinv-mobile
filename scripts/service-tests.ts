import assert from 'node:assert/strict';
import { PhraseRepository } from '../src/repositories/PhraseRepository';
import { SettingsRepository } from '../src/repositories/SettingsRepository';
import { MemoryStorage } from '../src/services/storage/memoryStorage';
import { StatisticsService } from '../src/services/statistics/StatisticsService';
import { TranslationService } from '../src/services/translation/TranslationService';

async function run() {
  const storage = new MemoryStorage();
  const phrases = new PhraseRepository(storage);
  const settings = new SettingsRepository(storage);
  const stats = new StatisticsService(storage);
  const translation = new TranslationService(phrases);

  const ru = await phrases.list({ language: 'ru' });
  assert.ok(ru.length >= 24, 'seed phrases should include the required Russian offline library');
  assert.ok(ru.some((phrase) => phrase.text.includes('Добро пожаловать')), 'seed phrases should contain voter greeting');

  const search = await phrases.list({ language: 'ru', query: 'бюллетень' });
  assert.ok(search.length >= 2, 'phrase search should find ballot phrases');

  const favoriteState = await phrases.toggleFavorite(ru[0].id);
  assert.equal(favoriteState, true, 'favorite should be enabled after first toggle');
  const favoritesOnly = await phrases.list({ language: 'ru', favoritesOnly: true });
  assert.equal(favoritesOnly.length, 1, 'favorites filter should return stored favorite');

  const created = await phrases.create({
    language: 'ru',
    text: 'Тестовая локальная фраза.',
    category: 'instructions',
    mediaId: 'test-gesture',
  });
  assert.equal(created.source, 'admin', 'created phrases should be admin sourced');
  await phrases.update(created.id, { text: 'Обновленная локальная фраза.' });
  const updated = await phrases.findById(created.id);
  assert.equal(updated?.text, 'Обновленная локальная фраза.', 'admin phrase update should persist');
  await phrases.delete(created.id);
  assert.equal(await phrases.findById(created.id), null, 'admin phrase delete should persist');

  const nextSettings = await settings.update({ language: 'kz', highContrast: true, fontScale: 1.5 });
  assert.equal(nextSettings.language, 'kz', 'language setting should persist');
  assert.equal(nextSettings.highContrast, true, 'contrast setting should persist');

  await stats.incrementSpeechStarted();
  await stats.incrementLanguage('kz');
  await stats.incrementPhraseUsed(ru[0].id);
  const nextStats = await stats.get();
  assert.equal(nextStats.speechStarts, 1, 'speech start should increment');
  assert.equal(nextStats.languageUsage.kz, 1, 'language usage should increment');
  assert.equal(nextStats.phraseUsage[ru[0].id], 1, 'phrase usage should increment by id only');

  const matched = await translation.translateText('ru', ru[0].text);
  assert.equal(matched.type, 'avatar', 'seed phrases with gesture keys should use avatar fallback');
  const fallback = await translation.translateText('ru', 'Неподготовленная фраза без медиа');
  assert.equal(fallback.type, 'fallback', 'unknown text should use visual/text fallback');

  console.log('service tests passed');
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

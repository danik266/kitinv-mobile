import assert from 'node:assert/strict';
import { PhraseRepository } from '../src/repositories/PhraseRepository';
import { SettingsRepository } from '../src/repositories/SettingsRepository';
import { MemoryStorage } from '../src/services/storage/memoryStorage';
import { TranslationService } from '../src/services/translation/TranslationService';

async function run() {
  const storage = new MemoryStorage();
  const phrases = new PhraseRepository(storage);
  const settings = new SettingsRepository(storage);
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

  const nextSettings = await settings.update({ language: 'kz', fontScale: 1.5 });
  assert.equal(nextSettings.language, 'kz', 'language setting should persist');
  assert.equal(nextSettings.fontScale, 1.5, 'font scale setting should persist');

  const matched = await translation.translateText('ru', ru[0].text);
  assert.equal(matched.type, 'avatar', 'seed phrases with gesture keys should use avatar fallback');
  const speechSequence = await translation.translateText('ru', 'Неподготовленная фраза без медиа');
  assert.equal(speechSequence.type, 'avatar', 'unknown recognized text should be shown by the 3D hand sequence');
  assert.equal(speechSequence.text, 'Неподготовленная фраза без медиа', 'speech translation should preserve recognized text');

  console.log('service tests passed');
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

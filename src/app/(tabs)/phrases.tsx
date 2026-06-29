import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';
import { SymbolView } from '@/components/ui/SymbolView';
import { useTranslation } from 'react-i18next';

import { AccessibleShell, EmptyState } from '@/components/production/AccessibleShell';
import { LanguageControl } from '@/components/production/LanguageControl';
import { phraseCategoryOrder } from '@/data/productionPhrases';
import { phraseRepository } from '@/services/productionServices';
import { AppLanguage, PhraseCategory, PhraseRecord } from '@/types/production';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function PhrasesScreen() {
  const { t, i18n } = useTranslation();
  const language = (i18n.language === 'kz' ? 'kz' : 'ru') as AppLanguage;
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PhraseCategory | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [phrases, setPhrases] = useState<PhraseRecord[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    const [items, favorites] = await Promise.all([
      phraseRepository.list({ language, query, category, favoritesOnly }),
      phraseRepository.getFavoriteIds(),
    ]);
    setPhrases(items);
    setFavoriteIds(favorites);
  }, [category, favoritesOnly, language, query]);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(useCallback(() => {
    load();
  }, [load]));

  const chips = useMemo(() => ['all' as const, ...phraseCategoryOrder], []);
  const favoriteSet = new Set(favoriteIds);
  const speechLocale = language === 'kz' ? 'kk-KZ' : 'ru-RU';

  const speakPhrase = useCallback(async (text: string) => {
    try {
      const speaking = await Speech.isSpeakingAsync();
      if (speaking) {
        await Speech.stop();
      }
      Speech.speak(text, {
        language: speechLocale,
        rate: 0.92,
        pitch: 1,
        onError: (error) => {
          if (__DEV__) {
            console.warn('Phrase TTS error:', error);
          }
          if (speechLocale !== 'ru-RU') {
            Speech.speak(text, {
              language: 'ru-RU',
              rate: 0.92,
              pitch: 1,
            });
          }
        },
      });
    } catch (error) {
      if (__DEV__) {
        console.warn('Phrase TTS fallback error:', error);
      }
      Speech.speak(text, {
        language: 'ru-RU',
        rate: 0.92,
        pitch: 1,
      });
    }
  }, [speechLocale]);

  return (
    <AccessibleShell title={t('phrase.title')} subtitle={t('phrase.subtitle')} right={<LanguageControl />}>
      <View style={[styles.searchRow, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <SymbolView name="magnifyingglass" size={20} tintColor={colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('common.search')}
          placeholderTextColor={colors.textSecondary}
          style={[styles.searchInput, { color: colors.text, fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}
        />
      </View>

      <View style={styles.chips}>
        {chips.map((item) => {
          const selected = item === category;
          return (
            <Pressable
              key={item}
              onPress={() => setCategory(item)}
              style={[styles.chip, { borderColor: colors.cardBorder, backgroundColor: selected ? Brand.primary : colors.card }]}
            >
              <Text style={[styles.chipText, { color: selected ? '#FFFFFF' : colors.text, fontFamily: getFontFamily('sansBold') }]}>
                {item === 'all' ? t('common.all') : t(`categories.${item}`)}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => setFavoritesOnly((value) => !value)}
          style={[styles.chip, { borderColor: colors.cardBorder, backgroundColor: favoritesOnly ? Brand.primary : colors.card }]}
        >
          <Text style={[styles.chipText, { color: favoritesOnly ? '#FFFFFF' : colors.text, fontFamily: getFontFamily('sansBold') }]}>
            {t('common.favorites')}
          </Text>
        </Pressable>
      </View>

      {phrases.length === 0 ? (
        <EmptyState icon="tray.fill" title={t('phrase.noResults')} text={t('phrase.noResultsText')} />
      ) : (
        phrases.map((phrase) => (
          <View
            key={phrase.id}
            style={[
              styles.phraseCard,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <View style={styles.metaRow}>
              <Text style={[styles.category, { color: Brand.primary, fontFamily: getFontFamily('sansBold') }]}>
                {t(`categories.${phrase.category}`)}
              </Text>
              <View style={styles.cardActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('translator.speak')}
                  hitSlop={8}
                  onPress={() => speakPhrase(phrase.text)}
                  style={({ pressed }) => [
                    styles.speakButton,
                    {
                      backgroundColor: Brand.primaryFaded,
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <SymbolView name="speaker.wave.2.fill" size={19} tintColor={Brand.primary} />
                </Pressable>
                <SymbolView name={favoriteSet.has(phrase.id) ? 'star.fill' : 'star'} size={20} tintColor={favoriteSet.has(phrase.id) ? '#FFB800' : colors.textSecondary} />
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/phrase/[id]', params: { id: phrase.id } })}
              style={({ pressed }) => [{ opacity: pressed ? 0.72 : 1 }]}
            >
              <Text style={[styles.phraseText, { color: colors.text, fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
                {phrase.text}
              </Text>
              <Text style={[styles.source, { color: colors.textSecondary, fontFamily: getFontFamily('sansMedium') }]}>
                {t('phrase.seed')}
              </Text>
            </Pressable>
          </View>
        ))
      )}
    </AccessibleShell>
  );
}

const styles = StyleSheet.create({
  searchRow: {
    minHeight: 58,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 42,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 13,
  },
  phraseCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  speakButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  category: {
    flex: 1,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  phraseText: {
    lineHeight: 26,
  },
  source: {
    fontSize: 12,
  },
});

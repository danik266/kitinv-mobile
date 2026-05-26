import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { AccessibleShell, ActionButton } from '@/components/production/AccessibleShell';
import { TranslationResultCard } from '@/components/production/TranslationResultCard';
import { phraseRepository, statisticsService, translationService } from '@/services/productionServices';
import { PhraseRecord, VisualTranslationResult } from '@/types/production';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function PhraseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const [phrase, setPhrase] = useState<PhraseRecord | null>(null);
  const [visual, setVisual] = useState<VisualTranslationResult | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    const next = await phraseRepository.findById(id);
    setPhrase(next);
    setVisual(next ? translationService.translatePhrase(next) : null);
    setIsFavorite(next ? await phraseRepository.isFavorite(next.id) : false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(useCallback(() => {
    load();
  }, [load]));

  const toggleFavorite = async () => {
    if (!phrase) return;
    const next = await phraseRepository.toggleFavorite(phrase.id);
    setIsFavorite(next);
  };

  const recordUse = async () => {
    if (phrase) {
      await statisticsService.incrementPhraseUsed(phrase.id);
    }
  };

  return (
    <AccessibleShell title={t('phrase.details')} subtitle={phrase?.text} right={
      <Pressable onPress={() => router.back()} style={[styles.back, { backgroundColor: colors.backgroundElement }]}>
        <SymbolView name="xmark" size={20} tintColor={colors.text} />
      </Pressable>
    }>
      <TranslationResultCard result={visual} />
      {phrase ? (
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Text style={[styles.category, { color: Brand.primary, fontFamily: getFontFamily('sansBold') }]}>
            {t(`categories.${phrase.category}`)}
          </Text>
          <Text style={[styles.text, { color: colors.text, fontSize: 26 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
            {phrase.text}
          </Text>
          <Text style={[styles.meta, { color: colors.textSecondary, fontFamily: getFontFamily('sansMedium') }]}>
            {phrase.source === 'seed' ? t('phrase.seed') : t('phrase.admin')} · {visual?.type ?? 'fallback'}
          </Text>
        </View>
      ) : null}
      <ActionButton
        icon={isFavorite ? 'star.slash.fill' : 'star.fill'}
        label={isFavorite ? t('phrase.unfavorite') : t('phrase.favorite')}
        onPress={toggleFavorite}
      />
      <ActionButton
        variant="primary"
        icon="play.fill"
        label={t('phrase.quick')}
        onPress={recordUse}
      />
      {phrase?.source === 'admin' ? (
        <ActionButton
          icon="pencil"
          label={t('common.edit')}
          onPress={() => router.push({ pathname: '/admin-phrases', params: { editId: phrase.id } })}
        />
      ) : null}
    </AccessibleShell>
  );
}

const styles = StyleSheet.create({
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.four,
    gap: 8,
  },
  category: {
    fontSize: 13,
    textTransform: 'uppercase',
  },
  text: {
    lineHeight: 34,
  },
  meta: {
    fontSize: 13,
  },
});

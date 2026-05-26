import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { AccessibleShell, EmptyState, SectionTitle } from '@/components/production/AccessibleShell';
import { phraseRepository, statisticsService } from '@/services/productionServices';
import { PhraseRecord, UsageStatistics } from '@/types/production';
import { emptyStatistics } from '@/services/statistics/StatisticsService';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function StatisticsScreen() {
  const { t } = useTranslation();
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const [stats, setStats] = useState<UsageStatistics>(emptyStatistics());
  const [phrases, setPhrases] = useState<Record<string, PhraseRecord>>({});

  const load = useCallback(async () => {
    const [nextStats, ru, kz] = await Promise.all([
      statisticsService.get(),
      phraseRepository.list({ language: 'ru' }),
      phraseRepository.list({ language: 'kz' }),
    ]);
    setStats(nextStats);
    setPhrases(Object.fromEntries([...ru, ...kz].map((phrase) => [phrase.id, phrase])));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const reset = async () => {
    await statisticsService.reset();
    await load();
    Alert.alert(t('statistics.reset'));
  };

  const topPhrases = Object.entries(stats.phraseUsage)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <AccessibleShell title={t('statistics.title')} subtitle={t('statistics.subtitle')}>
      <View style={styles.grid}>
        <StatCard icon="mic.fill" label={t('statistics.speech')} value={stats.speechStarts} />
        <StatCard icon="checklist" label={t('statistics.instructions')} value={stats.votingInstructionsOpened} />
        <StatCard icon="map.fill" label={t('statistics.map')} value={stats.navigationMapOpened} />
        <StatCard icon="plus.circle.fill" label={t('statistics.admin')} value={stats.adminPhraseCreates} />
      </View>

      <SectionTitle>{t('statistics.language')}</SectionTitle>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[styles.line, { color: colors.text, fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>RU: {stats.languageUsage.ru}</Text>
        <Text style={[styles.line, { color: colors.text, fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>KZ: {stats.languageUsage.kz}</Text>
      </View>

      <SectionTitle>{t('statistics.phrases')}</SectionTitle>
      {topPhrases.length === 0 ? (
        <EmptyState icon="chart.bar.fill" title={t('common.empty')} text={t('statistics.subtitle')} />
      ) : (
        topPhrases.map(([id, count]) => (
          <View key={id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.phrase, { color: colors.text, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
              {phrases[id]?.text ?? id}
            </Text>
            <Text style={[styles.count, { color: Brand.primary, fontFamily: getFontFamily('headExtraBold') }]}>{count}</Text>
          </View>
        ))
      )}

      <Pressable onPress={reset} style={styles.resetButton}>
        <Text style={[styles.resetText, { fontFamily: getFontFamily('sansBold') }]}>{t('statistics.reset')}</Text>
      </Pressable>
    </AccessibleShell>
  );

  function StatCard({ icon, label, value }: { icon: string; label: string; value: number }) {
    return (
      <View style={[styles.stat, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <SymbolView name={icon as any} size={26} tintColor={Brand.primary} />
        <Text style={[styles.value, { color: colors.text, fontSize: 28 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>{value}</Text>
        <Text style={[styles.statLabel, { color: colors.textSecondary, fontSize: 12 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>{label}</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  stat: {
    width: '48%',
    minHeight: 142,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  value: {
    lineHeight: 34,
  },
  statLabel: {
    textAlign: 'center',
    lineHeight: 16,
  },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
  },
  line: {
    lineHeight: 25,
  },
  phrase: {
    paddingRight: 46,
    lineHeight: 23,
  },
  count: {
    position: 'absolute',
    right: 16,
    top: 16,
    fontSize: 24,
  },
  resetButton: {
    minHeight: 54,
    borderRadius: BorderRadius.md,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
});

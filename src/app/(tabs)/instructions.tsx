import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { AccessibleShell } from '@/components/production/AccessibleShell';
import { LanguageControl } from '@/components/production/LanguageControl';
import { votingInstructionSteps } from '@/data/votingContent';
import { statisticsService } from '@/services/productionServices';
import { AppLanguage } from '@/types/production';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function VotingInstructionsScreen() {
  const { t, i18n } = useTranslation();
  const language = (i18n.language === 'kz' ? 'kz' : 'ru') as AppLanguage;
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();

  useEffect(() => {
    statisticsService.incrementVotingInstructionsOpened();
  }, []);

  return (
    <AccessibleShell title={t('instructions.title')} subtitle={t('instructions.subtitle')} right={<LanguageControl />}>
      {votingInstructionSteps.map((step, index) => (
        <View key={step.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.number}>
            <Text style={[styles.numberText, { fontFamily: getFontFamily('headExtraBold') }]}>{index + 1}</Text>
          </View>
          <View style={styles.icon}>
            <SymbolView name={step.icon as any} size={32} tintColor={Brand.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text, fontSize: 20 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
              {step.title[language]}
            </Text>
            <Text style={[styles.description, { color: colors.textSecondary, fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
              {step.description[language]}
            </Text>
          </View>
        </View>
      ))}
    </AccessibleShell>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  number: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  icon: {
    width: 58,
    height: 58,
    borderRadius: BorderRadius.md,
    backgroundColor: Brand.primaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    lineHeight: 27,
  },
  description: {
    marginTop: 4,
    lineHeight: 22,
  },
});

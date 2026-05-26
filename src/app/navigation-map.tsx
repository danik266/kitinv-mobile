import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { AccessibleShell, SectionTitle } from '@/components/production/AccessibleShell';
import { LanguageControl } from '@/components/production/LanguageControl';
import { navigationZones } from '@/data/votingContent';
import { statisticsService } from '@/services/productionServices';
import { AppLanguage } from '@/types/production';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function NavigationMapScreen() {
  const { t, i18n } = useTranslation();
  const language = (i18n.language === 'kz' ? 'kz' : 'ru') as AppLanguage;
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();

  useEffect(() => {
    statisticsService.incrementNavigationMapOpened();
  }, []);

  return (
    <AccessibleShell title={t('map.title')} subtitle={t('map.subtitle')} right={<LanguageControl />}>
      <View style={[styles.map, { backgroundColor: colors.backgroundElement, borderColor: colors.cardBorder }]}>
        {navigationZones.map((zone, index) => (
          <View key={zone.id} style={[styles.zone, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.zoneIcon}>
              <SymbolView name={zone.icon as any} size={28} tintColor={Brand.primary} />
            </View>
            <Text style={[styles.zoneTitle, { color: colors.text, fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
              {zone.title[language]}
            </Text>
            <Text style={[styles.zoneNumber, { color: Brand.primary, fontFamily: getFontFamily('headExtraBold') }]}>{index + 1}</Text>
          </View>
        ))}
      </View>
      <SectionTitle>{t('map.route')}</SectionTitle>
      {navigationZones.map((zone, index) => (
        <View key={`step-${zone.id}`} style={[styles.step, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Text style={[styles.stepNumber, { color: Brand.primary, fontFamily: getFontFamily('headExtraBold') }]}>{index + 1}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.stepTitle, { color: colors.text, fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
              {zone.title[language]}
            </Text>
            <Text style={[styles.stepText, { color: colors.textSecondary, fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
              {zone.description[language]}
            </Text>
          </View>
        </View>
      ))}
    </AccessibleShell>
  );
}

const styles = StyleSheet.create({
  map: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  zone: {
    width: '48%',
    minHeight: 126,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  zoneIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Brand.primaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoneTitle: {
    lineHeight: 20,
  },
  zoneNumber: {
    position: 'absolute',
    top: 10,
    right: 12,
    fontSize: 20,
  },
  step: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    gap: 14,
  },
  stepNumber: {
    width: 30,
    fontSize: 22,
  },
  stepTitle: {
    lineHeight: 24,
  },
  stepText: {
    marginTop: 4,
    lineHeight: 20,
  },
});

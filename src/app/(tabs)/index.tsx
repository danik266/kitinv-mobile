import React from 'react';
import { View, StyleSheet, Switch, Text } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AccessibleShell, ActionButton, SectionTitle } from '@/components/production/AccessibleShell';
import { LanguageControl } from '@/components/production/LanguageControl';
import { useAccessibility } from '@/context/AccessibilityContext';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';

export default function HomeScreen() {
  const { t } = useTranslation();
  const { isHighContrast, setHighContrast, fontSizeMultiplier, getFontFamily, colors } = useAccessibility();

  return (
    <AccessibleShell
      title={t('home.title')}
      subtitle={t('home.subtitle')}
      right={<LanguageControl />}
    >
      <View style={[styles.contrastCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.contrastLabel, { color: colors.text, fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
            {t('home.contrast')}
          </Text>
        </View>
        <Switch value={isHighContrast} onValueChange={setHighContrast} trackColor={{ true: Brand.primary }} />
      </View>

      <SectionTitle>{t('home.title')}</SectionTitle>
      <ActionButton
        variant="primary"
        icon="mic.fill"
        label={t('home.speech')}
        description={t('home.speechDesc')}
        onPress={() => router.push('/speech')}
      />
      <ActionButton
        icon="list.bullet.rectangle.portrait.fill"
        label={t('home.phrases')}
        description={t('home.phrasesDesc')}
        onPress={() => router.push('/phrases')}
      />
      <ActionButton
        icon="checklist"
        label={t('home.instructions')}
        description={t('home.instructionsDesc')}
        onPress={() => router.push('/instructions')}
      />
      <ActionButton
        icon="map.fill"
        label={t('home.map')}
        description={t('home.mapDesc')}
        onPress={() => router.push('/navigation-map')}
      />
      <ActionButton
        icon="gearshape.fill"
        label={t('home.settings')}
        description={t('home.settingsDesc')}
        onPress={() => router.push('/profile')}
      />
      <ActionButton
        icon="wrench.and.screwdriver.fill"
        label={t('home.admin')}
        description={t('home.adminDesc')}
        onPress={() => router.push('/admin-phrases')}
      />
      <ActionButton
        icon="chart.bar.fill"
        label={t('home.statistics')}
        description={t('home.statisticsDesc')}
        onPress={() => router.push('/statistics')}
      />
      <ActionButton
        icon="info.circle.fill"
        label={t('home.about')}
        description={t('home.aboutDesc')}
        onPress={() => router.push('/about')}
      />
    </AccessibleShell>
  );
}

const styles = StyleSheet.create({
  contrastCard: {
    minHeight: 72,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contrastLabel: {
    lineHeight: 24,
  },
});

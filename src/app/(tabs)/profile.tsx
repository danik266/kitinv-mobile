import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SymbolView } from 'expo-symbols';

import { AccessibleShell, ActionButton, SectionTitle } from '@/components/production/AccessibleShell';
import { LanguageControl } from '@/components/production/LanguageControl';
import { useAccessibility } from '@/context/AccessibilityContext';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const {
    fontSizeMultiplier,
    setFontSizeMultiplier,
    isHighContrast,
    setHighContrast,
    isScreenReaderEnabled,
    setScreenReaderEnabled,
    getFontFamily,
    colors,
  } = useAccessibility();

  const fontLabel = fontSizeMultiplier >= 1.5
    ? t('settings.fontMax')
    : fontSizeMultiplier >= 1.25
      ? t('settings.fontLarge')
      : t('settings.fontNormal');

  const cycleFont = () => {
    setFontSizeMultiplier(fontSizeMultiplier >= 1.5 ? 1 : fontSizeMultiplier + 0.25);
  };

  return (
    <AccessibleShell title={t('settings.title')} subtitle={t('settings.subtitle')} right={<LanguageControl />}>
      <SectionTitle>{t('settings.language')}</SectionTitle>
      <LanguageControl />

      <SettingRow label={t('settings.font')} value={fontLabel} icon="textformat.size" onPress={cycleFont} />

      <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={styles.icon}>
          <SymbolView name="circle.lefthalf.filled" size={24} tintColor={Brand.primary} />
        </View>
        <Text style={[styles.label, { color: colors.text, fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
          {t('settings.contrast')}
        </Text>
        <Switch value={isHighContrast} onValueChange={setHighContrast} trackColor={{ true: Brand.primary }} />
      </View>

      <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={styles.icon}>
          <SymbolView name="eye.fill" size={24} tintColor={Brand.primary} />
        </View>
        <Text style={[styles.label, { color: colors.text, fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
          {t('settings.visual')}
        </Text>
        <Switch value={!isScreenReaderEnabled} onValueChange={(value) => setScreenReaderEnabled(!value)} trackColor={{ true: Brand.primary }} />
      </View>

      <ActionButton icon="info.circle.fill" label={t('settings.about')} onPress={() => router.push('/about')} />
    </AccessibleShell>
  );

  function SettingRow({ label, value, icon, onPress }: { label: string; value: string; icon: string; onPress: () => void }) {
    return (
      <Pressable onPress={onPress} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={styles.icon}>
          <SymbolView name={icon as any} size={24} tintColor={Brand.primary} />
        </View>
        <Text style={[styles.label, { color: colors.text, fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
          {label}
        </Text>
        <Text style={[styles.value, { color: colors.textSecondary, fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
          {value}
        </Text>
      </Pressable>
    );
  }
}

const styles = StyleSheet.create({
  row: {
    minHeight: 76,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Brand.primaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
  },
  value: {
    maxWidth: 130,
    textAlign: 'right',
  },
});

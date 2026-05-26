import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { AccessibleShell } from '@/components/production/AccessibleShell';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function AboutScreen() {
  const { t } = useTranslation();
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const rows = [
    { icon: 'person.2.fill', text: t('about.purpose') },
    { icon: 'wifi.slash', text: t('about.offline') },
    { icon: 'lock.shield.fill', text: t('about.privacy') },
    { icon: 'link.badge.plus', text: t('about.connect') },
  ];

  return (
    <AccessibleShell title={t('about.title')} subtitle={t('about.subtitle')}>
      {rows.map((row) => (
        <View key={row.icon} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.icon}>
            <SymbolView name={row.icon as any} size={28} tintColor={Brand.primary} />
          </View>
          <Text style={[styles.text, { color: colors.text, fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
            {row.text}
          </Text>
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
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  icon: {
    width: 54,
    height: 54,
    borderRadius: BorderRadius.md,
    backgroundColor: Brand.primaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    lineHeight: 24,
  },
});

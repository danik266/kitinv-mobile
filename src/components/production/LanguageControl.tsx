import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Brand } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { statisticsService } from '@/services/productionServices';
import { AppLanguage } from '@/types/production';

export function LanguageControl() {
  const { i18n } = useTranslation();
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const active = (i18n.language === 'kz' ? 'kz' : 'ru') as AppLanguage;

  const setLanguage = async (language: AppLanguage) => {
    await i18n.changeLanguage(language);
    await statisticsService.incrementLanguage(language);
  };

  return (
    <View style={[styles.wrap, { backgroundColor: colors.backgroundElement }]} accessibilityRole="tablist">
      {(['ru', 'kz'] as AppLanguage[]).map((language) => {
        const selected = language === active;
        return (
          <Pressable
            key={language}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => setLanguage(language)}
            style={[styles.button, selected && { backgroundColor: Brand.primary }]}
          >
            <Text style={[styles.text, { color: selected ? '#FFFFFF' : colors.text, fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
              {language === 'ru' ? 'RU' : 'KZ'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
    gap: 4,
  },
  button: {
    minWidth: 50,
    minHeight: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    letterSpacing: 0,
  },
});

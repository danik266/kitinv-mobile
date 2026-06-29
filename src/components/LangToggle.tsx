import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SymbolView } from '@/components/ui/SymbolView';
import { useAccessibility } from '@/context/AccessibilityContext';

export function LangToggle() {
  const { i18n, t } = useTranslation();
  const { fontSizeMultiplier, getFontFamily, handlePress, activeElementId } = useAccessibility();

  const toggleLang = () => {
    const nextLang = i18n.language === 'ru' ? 'kz' : 'ru';
    i18n.changeLanguage(nextLang);
  };

  const isActive = activeElementId === 'lang-toggle';

  return (
    <Pressable 
      style={[
        styles.btn, 
        isActive && styles.activeBorder
      ]} 
      onPress={() => handlePress('lang-toggle', toggleLang, `Сменить язык на ${t('lang.switch')}`)}
      hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
    >
      <SymbolView name="globe" size={18} tintColor="#FFF" />
      <Text style={[styles.txt, { fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
        {t('lang.switch')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  activeBorder: {
    borderWidth: 3,
    borderColor: '#FFD700',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  txt: {
    color: '#FFF',
  }
});

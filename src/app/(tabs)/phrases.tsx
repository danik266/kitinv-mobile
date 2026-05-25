import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Brand, Colors, Spacing, BorderRadius } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { LangToggle } from '@/components/LangToggle';

export default function PhrasesScreen() {
  const { fontSizeMultiplier, getFontFamily, handlePress, activeElementId } = useAccessibility();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const colors = Colors.light;

  const translatePhrase = (text: string) => {
    router.push({ pathname: '/translator', params: { initialText: text } });
  };

  // Получаем списки фраз из локалей
  const greetingPhrases: string[] = t('phrases.greeting', { returnObjects: true });
  const rulesPhrases: string[] = t('phrases.rules', { returnObjects: true });
  const disabilityPhrases: string[] = t('phrases.disability', { returnObjects: true });

  const categories = [
    { title: t('phrases.categories.greeting'), items: greetingPhrases },
    { title: t('phrases.categories.rules'), items: rulesPhrases },
    { title: t('phrases.categories.disability'), items: disabilityPhrases },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={Brand.gradient} style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerRow}>
          <LangToggle />
        </View>
        <Text style={[styles.title, { fontSize: 32 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
          {t('phrases.title')}
        </Text>
        <Text style={[styles.subtitle, { fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
          {t('phrases.subtitle')}
        </Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: Spacing.four, paddingBottom: 100 }}>
        {categories.map((cat, catIdx) => (
          <View key={`cat-${catIdx}`} style={{ marginBottom: 24 }}>
            <Text style={[styles.sectionTitle, { fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
              {cat.title}
            </Text>
            {cat.items.map((phrase: string, pIdx: number) => (
              <Pressable
                key={`phrase-${catIdx}-${pIdx}`}
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.cardBorder, transform: [{ scale: pressed ? 0.98 : 1 }] },
                  activeElementId === `phrase-${catIdx}-${pIdx}` && { borderWidth: 3, borderColor: '#FFD700' }
                ]}
                onPress={() => handlePress(`phrase-${catIdx}-${pIdx}`, () => translatePhrase(phrase), `Фраза: ${phrase}`)}
              >
                <Text style={[styles.phraseText, { fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
                  {phrase}
                </Text>
                
                <View style={styles.actionRow}>
                  <View style={styles.playButton}>
                    <SymbolView name="play.circle.fill" size={24} tintColor={Brand.primary} />
                    <Text style={[styles.playText, { fontFamily: getFontFamily('sansBold') }]}>{t('phrases.play')}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.five,
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'flex-start', marginBottom: 8 },
  title: { color: '#FFF', textAlign: 'center' },
  subtitle: { color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginTop: 4 },
  sectionTitle: { color: Brand.primary, marginBottom: 12, marginLeft: 4 },
  card: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    borderWidth: 1,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12 },
      android: { elevation: 3 },
    }),
  },
  phraseText: { color: Colors.light.text, lineHeight: 26, marginBottom: 16 },
  actionRow: { flexDirection: 'row', justifyContent: 'flex-end', borderTopWidth: 1, borderColor: Colors.light.divider, paddingTop: 12 },
  playButton: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  playText: { color: Brand.primary, fontSize: 14 },
});

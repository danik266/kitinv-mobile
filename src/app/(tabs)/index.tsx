import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { Brand, Colors, Spacing, BorderRadius } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { LangToggle } from '@/components/LangToggle';

export default function StationScreen() {
  const { fontSizeMultiplier, getFontFamily, handlePress, activeElementId } = useAccessibility();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const colors = Colors.light;

  const steps: {title: string, desc: string}[] = t('station.steps', { returnObjects: true });
  const icons = ['door.left.hand.open', 'person.text.rectangle', 'doc.plaintext.fill', 'lock.fill', 'archivebox.fill'];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={Brand.gradient} style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerRow}>
          <LangToggle />
        </View>
        <Text style={[styles.title, { fontSize: 32 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
          {t('station.title')}
        </Text>
        <Text style={[styles.subtitle, { fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
          {t('station.subtitle')}
        </Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: Spacing.four, paddingBottom: 100 }}>
        <View style={styles.introBox}>
          <SymbolView name="info.circle.fill" size={24} tintColor={Brand.primary} />
          <Text style={[styles.introText, { fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
            {t('station.intro')}
          </Text>
        </View>

        {steps.map((step, index) => (
          <Pressable 
            key={index}
            onPress={() => handlePress(`step-${index}`, () => {}, `${step.title}. ${step.desc}`)}
            style={({ pressed }) => [
              styles.stepCard,
              { backgroundColor: colors.card, borderColor: colors.cardBorder, transform: [{ scale: pressed ? 0.98 : 1 }] },
              activeElementId === `step-${index}` && { borderWidth: 3, borderColor: '#FFD700' }
            ]}
          >
            <View style={styles.stepNumberBadge}>
              <Text style={[styles.stepNumber, { fontFamily: getFontFamily('headExtraBold') }]}>{index + 1}</Text>
            </View>
            
            <View style={styles.stepIconWrap}>
              <SymbolView name={icons[index % icons.length] as any} size={28} tintColor={Brand.primary} />
            </View>
            
            <View style={styles.stepContent}>
              <Text style={[styles.stepTitle, { fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
                {step.title}
              </Text>
              <Text style={[styles.stepDesc, { fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
                {step.desc}
              </Text>
            </View>
          </Pressable>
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
  introBox: {
    flexDirection: 'row',
    backgroundColor: Brand.primaryFaded,
    padding: 16,
    borderRadius: BorderRadius.lg,
    marginBottom: 24,
    alignItems: 'center',
    gap: 12,
  },
  introText: { flex: 1, color: Brand.primary },
  stepCard: {
    flexDirection: 'row',
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    borderWidth: 1,
    alignItems: 'center',
    gap: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12 },
      android: { elevation: 3 },
    }),
  },
  stepNumberBadge: {
    position: 'absolute',
    top: -10,
    left: -10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  stepNumber: { color: '#FFF', fontSize: 14 },
  stepIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Brand.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepContent: { flex: 1 },
  stepTitle: { color: Colors.light.text, marginBottom: 4 },
  stepDesc: { color: Colors.light.textSecondary, lineHeight: 20 },
});

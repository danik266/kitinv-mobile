import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { SamgaLogo } from '@/components/SamgaLogo';
import { useAuth } from '@/context/AuthContext';
import { BottomTabInset, Brand, BorderRadius, Colors, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { LangToggle } from '@/components/LangToggle';

export default function ProfileScreen() {
  const {
    fontSizeMultiplier,
    setFontSizeMultiplier,
    isScreenReaderEnabled,
    setScreenReaderEnabled,
    handlePress,
    activeElementId,
    isHighContrast,
    setHighContrast,
    getFontFamily,
    getLineHeight,
    colors: c,
  } = useAccessibility();
  
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const toggleFontSize = () => {
    const next = fontSizeMultiplier >= 1.5 ? 1 : fontSizeMultiplier + 0.25;
    setFontSizeMultiplier(next);
  };

  return (
    <View style={[s.root, { backgroundColor: c.background }]}>
      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingBottom: BottomTabInset + 20 }} showsVerticalScrollIndicator={false}>
          {/* Gradient Profile Header */}
          <LinearGradient colors={Brand.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.header, { paddingTop: insets.top + 16 }]}>
            <View style={s.headerRow}>
              <LangToggle />
            </View>
            <View style={s.avatar}>
              <SymbolView name="person.fill" size={36} tintColor={Brand.primary} />
            </View>
            <Text style={[s.name, { fontFamily: getFontFamily('headExtraBold') }]}>{t('profile.voter')}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
              <SymbolView name="checkmark.seal.fill" size={16} tintColor="rgba(255,255,255,0.8)" />
              <Text style={[s.sub, { marginTop: 0, fontFamily: getFontFamily('sansSemiBold') }]}>{t('profile.accessibleStation')}</Text>
            </View>
          </LinearGradient>

          {/* Menu */}
          <View style={s.menuSection}>
            {/* Accessibility Settings */}
            <View style={[s.sectionTitleRow, { paddingHorizontal: Spacing.four, marginTop: 12, marginBottom: 8 }]}>
              <Text style={[s.sectionTitle, { color: c.text, fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>{t('profile.accessibility')}</Text>
            </View>

            <Pressable
              style={[
                s.menuItem,
                { backgroundColor: c.card, borderColor: c.cardBorder },
                activeElementId === 'prof-font' && s.activeBorder
              ]}
              onPress={() => handlePress('prof-font', toggleFontSize, t('profile.fontSize'))}
            >
              <View style={s.menuIcon}>
                <SymbolView name="textformat.size" size={18} tintColor={Brand.primary} />
              </View>
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={[s.menuLabel, { color: c.text, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), lineHeight: getLineHeight(16 * fontSizeMultiplier) }]}>{t('profile.fontSize')}</Text>
                <Text style={{ fontSize: 13, fontFamily: getFontFamily('sansMedium'), color: c.textSecondary, lineHeight: getLineHeight(13) }}>
                  {fontSizeMultiplier === 1 ? t('profile.fontNormal') : fontSizeMultiplier === 1.25 ? t('profile.fontLarge') : t('profile.fontMax')}
                </Text>
              </View>
            </Pressable>

            <Pressable
              style={[
                s.menuItem,
                { backgroundColor: c.card, borderColor: c.cardBorder },
                activeElementId === 'prof-reader' && s.activeBorder
              ]}
              onPress={() => handlePress('prof-reader', () => setScreenReaderEnabled(!isScreenReaderEnabled), t('profile.screenReader'))}
            >
              <View style={s.menuIcon}>
                <SymbolView name={isScreenReaderEnabled ? "speaker.wave.3.fill" : "speaker.slash.fill"} size={18} tintColor={Brand.primary} />
              </View>
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={[s.menuLabel, { color: c.text, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), lineHeight: getLineHeight(16 * fontSizeMultiplier) }]}>{t('profile.screenReader')}</Text>
                <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: getFontFamily('sansMedium'), lineHeight: getLineHeight(13) }}>{isScreenReaderEnabled ? t('profile.on') : t('profile.off')}</Text>
              </View>
              <View style={[s.toggle, { backgroundColor: isScreenReaderEnabled ? Brand.primary : '#E5E5E5' }]}>
                <View style={[s.toggleThumb, { marginLeft: isScreenReaderEnabled ? 18 : 2 }]} />
              </View>
            </Pressable>

            <Pressable
              style={[
                s.menuItem,
                { backgroundColor: c.card, borderColor: c.cardBorder },
                activeElementId === 'prof-contrast' && s.activeBorder
              ]}
              onPress={() => handlePress('prof-contrast', () => setHighContrast(!isHighContrast), t('profile.highContrast'))}
            >
              <View style={s.menuIcon}>
                <SymbolView name="circle.lefthalf.filled" size={18} tintColor={Brand.primary} />
              </View>
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={[s.menuLabel, { color: c.text, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), lineHeight: getLineHeight(16 * fontSizeMultiplier) }]}>{t('profile.highContrast')}</Text>
                <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: getFontFamily('sansMedium'), lineHeight: getLineHeight(13) }}>{isHighContrast ? t('profile.on') : t('profile.off')}</Text>
              </View>
              <View style={[s.toggle, { backgroundColor: isHighContrast ? '#000' : '#E5E5E5', borderWidth: isHighContrast ? 2 : 0, borderColor: '#000' }]}>
                <View style={[s.toggleThumb, { marginLeft: isHighContrast ? 18 : 2, backgroundColor: '#FFF' }]} />
              </View>
            </Pressable>

          </View>

          <View style={s.footer}>
            <SamgaLogo size={32} color={c.textSecondary} />
            <Text style={{ fontSize: 12, fontWeight: '600', color: c.textSecondary }}>SAMGA Assist v1.0</Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: Spacing.four, paddingTop: Spacing.five, paddingBottom: Spacing.four, alignItems: 'center', borderBottomLeftRadius: BorderRadius.xl, borderBottomRightRadius: BorderRadius.xl },
  headerRow: { position: 'absolute', top: 50, right: 16, zIndex: 10 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12 }, android: { elevation: 6 } }) },
  avatarLetter: { fontSize: 36, color: Brand.primary },
  name: { fontSize: 24, color: '#FFF', marginTop: 16, letterSpacing: -0.5 },
  sub: { fontSize: 15, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  statsRow: { flexDirection: 'row', marginTop: 20, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: BorderRadius.lg, paddingVertical: 14, alignItems: 'center', width: '100%' },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statVal: { fontSize: 20, color: '#FFF' },
  statLbl: { fontSize: 11, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: 0.5 },
  statDiv: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.2)' },
  menuSection: { paddingHorizontal: Spacing.four, marginTop: 20, gap: 8 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: BorderRadius.xl, borderWidth: 1, gap: 14 },
  menuIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Brand.primaryFaded, justifyContent: 'center', alignItems: 'center' },
  menuLabel: { fontSize: 16 },
  signOut: { marginHorizontal: Spacing.four, marginTop: 20, padding: 16, borderRadius: BorderRadius.lg, borderWidth: 1.5, borderColor: '#FF3B30', alignItems: 'center' },
  signOutTxt: { fontSize: 16, color: '#FF3B30' },
  signIn: { marginHorizontal: Spacing.four, marginTop: 20, borderRadius: BorderRadius.lg, overflow: 'hidden' },
  signInGrad: { paddingVertical: 16, alignItems: 'center' },
  signInTxt: { color: '#FFF', fontSize: 17 },
  activeBorder: {
    borderWidth: 3,
    borderColor: '#FFD700',
    borderRadius: BorderRadius.md,
  },
  toggle: {
    width: 40,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFF',
  },
  sectionTitleRow: {
    paddingHorizontal: Spacing.four,
  },
  sectionTitle: {
    fontWeight: '800',
  },
  footer: { alignItems: 'center', marginTop: 40, gap: 8, paddingBottom: 40, opacity: 0.4 },
});

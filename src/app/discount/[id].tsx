import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from '@/components/ui/SymbolView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand, BorderRadius, Colors, Spacing } from '@/constants/theme';
import { DISCOUNTS } from '../(tabs)/discounts';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function DiscountDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const colors = Colors.light;
  const { handlePress, activeElementId, fontSizeMultiplier, speak } = useAccessibility();

  const discount = DISCOUNTS.find(d => d.id === id);

  React.useEffect(() => {
    if (discount) {
      speak(`${discount.title}. Компания ${discount.company}. Чтобы узнать подробности, нажимайте на карточки ниже.`);
    }
  }, [id]);

  if (!discount) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ fontSize: 16 * fontSizeMultiplier }}>Скидка не найдена</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: Brand.primary, marginTop: 10, fontSize: 16 * fontSizeMultiplier }}>Вернуться назад</Text>
        </Pressable>
      </View>
    );
  }

  const handleShowOnMap = () => {
    router.push({
      pathname: '/(tabs)',
      params: { 
        lat: discount.latitude, 
        lng: discount.longitude, 
        title: discount.title 
      }
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header with Gradient */}
        <LinearGradient
          colors={Brand.gradient}
          style={[styles.header, { paddingTop: Math.max(insets.top, 20) + 10 }]}
        >
          <View style={styles.topNav}>
            <Pressable 
              style={[
                styles.backButton,
                activeElementId === 'back-btn' && styles.activeBorder
              ]} 
              onPress={() => handlePress('back-btn', () => router.back(), 'Назад к списку')}
            >
              <SymbolView name="chevron.left" size={20} tintColor="#FFF" weight="bold" />
            </Pressable>
          </View>
          <View style={styles.headerContent}>
            <View style={styles.iconCircle}>
              <SymbolView name={discount.icon as any} size={40} tintColor={Brand.primary} />
            </View>
            <Text style={[styles.title, { fontSize: 26 * fontSizeMultiplier }]}>{discount.title}</Text>
            <Text style={[styles.company, { fontSize: 16 * fontSizeMultiplier }]}>{discount.company}</Text>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Discount Badge */}
          <View style={styles.mainBadge}>
            <Text style={[styles.mainBadgeText, { fontSize: 18 * fontSizeMultiplier }]}>-{discount.percent}% СКИДКА</Text>
          </View>

          {/* Details Section */}
          <Pressable 
            style={[
              styles.section,
              activeElementId === 'det-desc' && styles.activeBorder
            ]}
            onPress={() => handlePress('det-desc', () => {}, `Описание: ${discount.description}`)}
          >
            <Text style={[styles.sectionTitle, { fontSize: 20 * fontSizeMultiplier }]}>Подробности</Text>
            <Text style={[styles.description, { color: colors.textSecondary, fontSize: 16 * fontSizeMultiplier }]}>
              {discount.description}
            </Text>
          </Pressable>

          {/* Info Grid */}
          <View style={styles.infoGrid}>
            <Pressable 
              style={[
                styles.infoCard, 
                { backgroundColor: colors.card, borderColor: colors.cardBorder },
                activeElementId === 'det-who' && styles.activeBorder
              ]}
              onPress={() => handlePress('det-who', () => {}, `Для кого: ${discount.forWhom}`)}
            >
              <SymbolView name="person.2.fill" size={20} tintColor={Brand.primary} />
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Для кого</Text>
              <Text style={[styles.infoValue, { color: colors.text, fontSize: 15 * fontSizeMultiplier }]}>{discount.forWhom}</Text>
            </Pressable>

            <Pressable 
              style={[
                styles.infoCard, 
                { backgroundColor: colors.card, borderColor: colors.cardBorder },
                activeElementId === 'det-hours' && styles.activeBorder
              ]}
              onPress={() => handlePress('det-hours', () => {}, `Режим работы: ${discount.hours}`)}
            >
              <SymbolView name="clock.fill" size={20} tintColor={Brand.primary} />
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Режим работы</Text>
              <Text style={[styles.infoValue, { color: colors.text, fontSize: 15 * fontSizeMultiplier }]}>{discount.hours}</Text>
            </Pressable>
          </View>

          {/* Address Section */}
          <Pressable 
            style={[
              styles.addressCard, 
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
              activeElementId === 'det-addr' && styles.activeBorder
            ]}
            onPress={() => handlePress('det-addr', () => {}, `Адрес: ${discount.address}`)}
          >
            <View style={styles.addressInfo}>
              <SymbolView name="mappin.and.ellipse" size={22} tintColor={Brand.primary} />
              <View>
                <Text style={[styles.addressLabel, { color: colors.textSecondary }]}>Адрес</Text>
                <Text style={[styles.addressValue, { color: colors.text, fontSize: 16 * fontSizeMultiplier }]}>{discount.address}</Text>
              </View>
            </View>
          </Pressable>

          {/* Map Button */}
          <Pressable 
            style={({ pressed }) => [
              styles.mapButton, 
              { backgroundColor: Brand.primary, opacity: pressed ? 0.9 : 1 },
              activeElementId === 'det-map' && styles.activeBorder
            ]}
            onPress={() => handlePress('det-map', handleShowOnMap, 'Кнопка Показать на карте')}
          >
            <SymbolView name="map.fill" size={20} tintColor="#FFF" weight="bold" />
            <Text style={[styles.mapButtonText, { fontSize: 18 * fontSizeMultiplier }]}>Показать на карте</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingBottom: 40,
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
  },
  topNav: {
    height: 44,
    justifyContent: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 },
      android: { elevation: 10 },
    }),
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFF',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  company: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
    fontWeight: '600',
  },
  content: {
    padding: 20,
    paddingTop: 10,
  },
  mainBadge: {
    backgroundColor: '#FF3B30',
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: BorderRadius.full,
    marginTop: -30,
    marginBottom: 35,
    ...Platform.select({
      ios: { shadowColor: '#FF3B30', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 15 },
      android: { elevation: 8 },
    }),
  },
  mainBadgeText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  infoCard: {
    flex: 1,
    padding: 16,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  addressCard: {
    padding: 20,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    marginBottom: 30,
  },
  addressInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  addressLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  addressValue: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  mapButton: {
    flexDirection: 'row',
    height: 60,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    ...Platform.select({
      ios: { shadowColor: Brand.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
      android: { elevation: 8 },
    }),
  },
  mapButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  activeBorder: {
    borderWidth: 3,
    borderColor: '#FFD700',
    borderRadius: BorderRadius.xl,
  },
});

import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from '@/components/ui/SymbolView';

import { BottomTabInset, Brand, BorderRadius, Colors, Spacing } from '@/constants/theme';

import { router } from 'expo-router';
import { useAccessibility } from '@/context/AccessibilityContext';

const CATS = [
  { id: 'all', label: 'Все', icon: 'tag.fill' },
  { id: 'food', label: 'Еда', icon: 'fork.knife' },
  { id: 'health', label: 'Здоровье', icon: 'pills.fill' },
];

export const DISCOUNTS = [
  { 
    id: '1', 
    title: 'Социальная скидка 10%', 
    company: 'Аптека Биосфера', 
    percent: 10, 
    category: 'health', 
    address: 'ул. Астана, 57', 
    hours: '08:00 - 22:00',
    forWhom: 'Инвалиды 1, 2 группы',
    icon: 'pills.fill', 
    latitude: 52.2850, 
    longitude: 76.9550,
    description: 'Скидка предоставляется на все лекарственные препараты при предъявлении удостоверения.'
  },
  { 
    id: '2', 
    title: 'Льготные лекарства 15%', 
    company: 'Еврофарма', 
    percent: 15, 
    category: 'health', 
    address: 'ул. Сатпаева, 49', 
    hours: '09:00 - 21:00',
    forWhom: 'Инвалиды всех групп',
    icon: 'cross.case.fill', 
    latitude: 52.2890, 
    longitude: 76.9700,
    description: 'Специальная цена на жизненно важные медикаменты для жителей всего Казахстана.'
  },
  { 
    id: '3', 
    title: 'Продуктовая корзина -5%', 
    company: 'Супермаркет Small', 
    percent: 5, 
    category: 'food', 
    address: 'ул. Камзина, 67/1', 
    hours: '08:00 - 23:00',
    forWhom: 'Инвалиды 1 группы и дети-инвалиды',
    icon: 'cart.fill', 
    latitude: 52.2873, 
    longitude: 76.9674,
    description: 'Скидка действует на социально значимые товары (хлеб, молоко, крупы).'
  },
  { 
    id: '4', 
    title: 'Скидка на диагностику 20%', 
    company: 'Медицинский центр "Мир"', 
    percent: 20, 
    category: 'health', 
    address: 'ул. Ломова, 38', 
    hours: '08:00 - 18:00',
    forWhom: 'Инвалиды 1, 2, 3 группы',
    icon: 'heart.text.square.fill', 
    latitude: 52.2750, 
    longitude: 76.9500,
    description: 'Скидка на МРТ, КТ и анализы. Требуется предварительная запись.'
  },
];

export default function DiscountsScreen() {
  const colors = Colors.light;
  const [activeCat, setActiveCat] = React.useState('all');
  const insets = useSafeAreaInsets();
  const { handlePress, activeElementId, fontSizeMultiplier, getFontFamily } = useAccessibility();

  const filtered = activeCat === 'all' ? DISCOUNTS : DISCOUNTS.filter(d => d.category === activeCat);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ flex: 1 }}>
        {/* Gradient Header */}
        <LinearGradient colors={Brand.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.headerGrad, { paddingTop: insets.top + 16 }]}>
          <Text style={[styles.headerTitle, { fontSize: 32 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>Скидки и льготы</Text>
          <Text style={[styles.headerSub, { fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansSemiBold') }]}>Казахстан</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={[styles.statNum, { fontFamily: getFontFamily('headExtraBold') }]}>{DISCOUNTS.length}</Text>
              <Text style={[styles.statLbl, { fontFamily: getFontFamily('headExtraBold') }]}>Скидок</Text>
            </View>
            <View style={styles.statDiv} />
            <View style={styles.stat}>
              <Text style={[styles.statNum, { fontFamily: getFontFamily('headExtraBold') }]}>12</Text>
              <Text style={[styles.statLbl, { fontFamily: getFontFamily('headExtraBold') }]}>Мест</Text>
            </View>
            <View style={styles.statDiv} />
            <View style={styles.stat}>
              <Text style={[styles.statNum, { fontFamily: getFontFamily('headExtraBold') }]}>100%</Text>
              <Text style={[styles.statLbl, { fontFamily: getFontFamily('headExtraBold') }]}>Выгода</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catsScroll} contentContainerStyle={styles.catsContent}>
          {CATS.map(cat => {
            const active = activeCat === cat.id;
            const elementId = `cat-${cat.id}`;
            return (
              <Pressable 
                key={cat.id} 
                style={[
                  styles.chip, 
                  { backgroundColor: active ? Brand.primary : Brand.primaryFaded, borderColor: active ? Brand.primary : 'rgba(33,130,252,0.12)' },
                  activeElementId === elementId && styles.activeBorder
                ]} 
                onPress={() => handlePress(elementId, () => setActiveCat(cat.id), `Категория ${cat.label}`)}
              >
                <SymbolView name={cat.icon as any} size={15} tintColor={active ? '#FFF' : Brand.primary} weight="bold" />
                <Text style={[styles.chipLabel, { color: active ? '#FFF' : Brand.primary, fontSize: 14 * fontSizeMultiplier }]}>{cat.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* List */}
        <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: BottomTabInset + 20, gap: 12 }} showsVerticalScrollIndicator={false}>
          {filtered.map(d => (
            <Pressable 
              key={d.id} 
              onPress={() => handlePress(`discount-${d.id}`, () => router.push({ pathname: '/discount/[id]', params: { id: d.id } }), `${d.title}. ${d.company}`)}
              style={({ pressed }) => [
                styles.card, 
                { backgroundColor: colors.card, borderColor: colors.cardBorder, transform: [{ scale: pressed ? 0.98 : 1 }] },
                activeElementId === `discount-${d.id}` && styles.activeBorder
              ]}
            >
              <View style={styles.cardIcon}>
                <SymbolView name={d.icon as any} size={22} tintColor={Brand.primary} />
              </View>
              <View style={styles.cardInfo}>
                <Text style={[styles.cardTitle, { color: colors.text, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>{d.title}</Text>
                <Text style={[styles.cardSub, { color: colors.textSecondary, fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>{d.company}</Text>
                <Text style={[styles.cardMeta, { color: colors.textSecondary, fontSize: 12 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>{d.forWhom}</Text>
              </View>
              <View style={styles.badge}>
                <Text style={[styles.badgeText, { fontFamily: getFontFamily('headExtraBold') }]}>-{d.percent}%</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerGrad: { paddingHorizontal: Spacing.four, paddingTop: Spacing.four, paddingBottom: Spacing.five, borderBottomLeftRadius: BorderRadius.xl, borderBottomRightRadius: BorderRadius.xl },
  headerTitle: { fontSize: 32, fontWeight: '900', color: '#FFF', letterSpacing: -1 },
  headerSub: { fontSize: 15, color: 'rgba(255,255,255,0.8)', fontWeight: '600', marginTop: 4 },
  activeBorder: {
    borderWidth: 3,
    borderColor: '#FFD700',
    borderRadius: BorderRadius.xl,
  },
  statsRow: { flexDirection: 'row', marginTop: 20, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: BorderRadius.lg, paddingVertical: 14, alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '900', color: '#FFF' },
  statLbl: { fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.8)', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  statDiv: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.2)' },
  catsScroll: { maxHeight: 52, marginTop: 20 },
  catsContent: { paddingHorizontal: Spacing.four, gap: 8 },
  chip: { height: 38, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderRadius: BorderRadius.full, gap: 6, borderWidth: 1.5 },
  chipLabel: { fontSize: 14, fontWeight: '700' },
  list: { flex: 1, paddingHorizontal: Spacing.four, marginTop: 20 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: BorderRadius.xl, borderWidth: 1, gap: 14, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 16 }, android: { elevation: 3 } }) },
  cardIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: Brand.primaryFaded, justifyContent: 'center', alignItems: 'center' },
  cardInfo: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 16 },
  cardSub: { fontSize: 13 },
  cardMeta: { fontSize: 12, opacity: 0.7 },
  badge: { backgroundColor: Brand.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: BorderRadius.md },
  badgeText: { color: '#FFF', fontSize: 15 },
});

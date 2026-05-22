import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
  LayoutAnimation,
  Linking,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';

import { SamgaLogo } from '@/components/SamgaLogo';
import { BottomTabInset, Brand, BorderRadius, Colors, Spacing } from '@/constants/theme';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAccessibility } from '@/context/AccessibilityContext';
import { DISCOUNTS } from './discounts';
import { VideoCallService } from '@/lib/videoCallService';

const CATEGORIES = [
  { id: 'all', label: 'Все', icon: 'map.fill' },
  { id: 'ramp', label: 'Пандусы', icon: 'figure.roll' },
  { id: 'elevator', label: 'Лифты', icon: 'arrow.up.and.down.and.sparkles' },
  { id: 'parking', label: 'Парковка', icon: 'p.square.fill' },
  { id: 'toilet', label: 'Туалеты', icon: 'figure.and.child.holdinghands' },
  { id: 'entrance', label: 'Входы', icon: 'door.left.hand.open' },
];

const MOCK_PLACES = [
  { id: '1', name: 'АКСиТ — Главный корпус', category: 'ramp', address: 'ул. Сатпаева, 86', rating: 4.9, verified: true, distance: '0 м', latitude: 43.2389, longitude: 76.9096, feature: 'Пандус у входа' },
  { id: '2', name: 'ТРЦ Mega Alma-Ata', category: 'ramp', address: 'ул. Розыбакиева, 263', rating: 4.7, verified: true, distance: '3.2 км', latitude: 43.2150, longitude: 76.8930, feature: 'Лифты, пандусы, парковка' },
  { id: '3', name: 'Центральный Парк Горького', category: 'entrance', address: 'ул. Гоголя, 1', rating: 4.8, verified: true, distance: '2.1 км', latitude: 43.2430, longitude: 76.9450, feature: 'Доступные дорожки' },
  { id: '4', name: 'Акимат г. Алматы', category: 'ramp', address: 'пл. Республики', rating: 4.8, verified: true, distance: '4.5 км', latitude: 43.2380, longitude: 76.9455, feature: 'Оборудованный заезд' },
  { id: '5', name: 'Поликлиника №4', category: 'elevator', address: 'ул. Сатпаева, 90', rating: 4.5, verified: true, distance: '0.3 км', latitude: 43.2395, longitude: 76.9110, feature: 'Лифт, пандус' },
  { id: '6', name: 'ТРЦ Dostyk Plaza', category: 'parking', address: 'ул. Самал-2, 111', rating: 4.6, verified: true, distance: '5.0 км', latitude: 43.2330, longitude: 76.9570, feature: 'Парковка для инвалидов' },
  { id: '7', name: 'Библиотека АКСиТ', category: 'entrance', address: 'ул. Сатпаева, 86', rating: 4.9, verified: true, distance: '0 м', latitude: 43.2391, longitude: 76.9098, feature: 'Доступный вход' },
  { id: '8', name: 'ЦОН (Гос. услуги)', category: 'ramp', address: 'ул. Байтурсынова, 65', rating: 4.4, verified: true, distance: '1.8 км', latitude: 43.2420, longitude: 76.9200, feature: 'Пандус, кнопка вызова' },
];

const DISCOUNT_CATS = [
  { id: 'all', label: 'Все', icon: 'tag.fill' },
  { id: 'food', label: 'Еда', icon: 'fork.knife' },
  { id: 'health', label: 'Здоровье', icon: 'pills.fill' },
];

export default function MapScreen() {
  const acc = useAccessibility();
  const { fontSizeMultiplier, handlePress, activeElementId, speak, userRole, getFontFamily } = acc;

  // ── Волонтёрский дашборд ──
  if (userRole === 'volunteer') {
    const insets = require('react-native-safe-area-context').useSafeAreaInsets();
    const colors = acc.colors;
    const VOLUNTEER_ITEMS = [
      { id: 'tasks', icon: 'list.clipboard.fill', title: 'Мои задачи', desc: '3 активных запроса от студентов', color: '#FF6B6B' },
      { id: 'schedule', icon: 'calendar', title: 'Расписание смен', desc: 'Следующая: завтра, 10:00', color: '#26de81' },
      { id: 'internship', icon: 'briefcase.fill', title: 'Стажировки', desc: '5 вакансий в колледже', color: '#4B7BEC' },
      { id: 'hours', icon: 'clock.fill', title: 'Мои часы', desc: '24 часа волонтёрства', color: '#FF9500' },
    ];
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
          <LinearGradient colors={isOnline ? ['#26de81', '#20bf6b'] : ['#999', '#666']} style={{ paddingTop: insets.top + 20, paddingBottom: 28, paddingHorizontal: 24, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 28 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: '#FFF' }}>Привет, волонтёр! 💚</Text>
              <Pressable onPress={toggleOnline} style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: 10, borderRadius: 12 }}>
                <SymbolView name={isOnline ? "antenna.radiowaves.left.and.right" : "antenna.radiowaves.left.and.right.slash"} size={20} tintColor="#FFF" />
              </Pressable>
            </View>
            <Text style={{ fontSize: 15 * fontSizeMultiplier, color: 'rgba(255,255,255,0.85)', fontFamily: getFontFamily('sansSemiBold'), marginTop: 4 }}>{isOnline ? 'Вы в сети. Ожидайте вызовов.' : 'Вы не в сети. Нажмите на иконку антенны, чтобы выйти онлайн.'}</Text>
          </LinearGradient>


          <View style={{ padding: 24, gap: 12 }}>
            <Text style={{ fontSize: 14, fontFamily: getFontFamily('sansExtraBold'), color: colors.textSecondary, textTransform: 'uppercase', marginBottom: 4, marginLeft: 4 }}>Меню управления</Text>
            {VOLUNTEER_ITEMS.map(item => (
              <Pressable key={item.id} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 20, padding: 18, gap: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)', transform: [{ scale: pressed ? 0.98 : 1 }] }]} onPress={() => speak(item.title + '. ' + item.desc)}>
                <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: item.color + '15', justifyContent: 'center', alignItems: 'center' }}>
                  <SymbolView name={item.icon as any} size={22} tintColor={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), color: colors.text }}>{item.title}</Text>
                  <Text style={{ fontSize: 13 * fontSizeMultiplier, color: colors.textSecondary, fontFamily: getFontFamily('sansMedium'), marginTop: 2 }}>{item.desc}</Text>
                </View>
                <SymbolView name="chevron.right" size={14} tintColor={colors.textSecondary} />
              </Pressable>
            ))}
          </View>
        </ScrollView>

      </View>
    );
  }

  // ── Студенческая карта (оригинал) ──
  const [activeCategory, setActiveCategory] = React.useState('all');
  const [places, setPlaces] = React.useState(MOCK_PLACES);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isSearchExpanded, setIsSearchExpanded] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'map' | 'discounts'>('map');
  const [discountCat, setDiscountCat] = React.useState('all');
  const [loading, setLoading] = React.useState(false);
  const [userLocation, setUserLocation] = React.useState<Location.LocationObject | null>(null);
  const [isFullMap, setIsFullMap] = React.useState(false);
  const [selectedPlace, setSelectedPlace] = React.useState<Place | null>(null);
  const [isLocating, setIsLocating] = React.useState(false);
  const [isOnline, setIsOnline] = React.useState(false);
  const params = useLocalSearchParams();
  const mapRef = React.useRef<MapView>(null);
  const fullMapRef = React.useRef<MapView>(null);
  const colors = acc.colors;

  const isFocused = require('expo-router').usePathname() === '/';
  
  React.useEffect(() => {
    if (isFocused && userRole === 'student') {
      speak(`Карта Алматы. Найдено ${places.length} доступных объектов рядом с колледжем SAMGA. Листайте список ниже или выберите категорию.`);
    }
  }, [isFocused]);

  React.useEffect(() => {
    if (params.lat && params.lng) {
      const lat = parseFloat(params.lat as string);
      const lng = parseFloat(params.lng as string);
      // Logic for centering handled by YandexMapView props now
    }
  }, [params.lat, params.lng]);

  const [currentStepIdx, setCurrentStepIdx] = React.useState(-1);
  const spokenSteps = React.useRef<Set<number>>(new Set());


  const toggleOnline = async () => {
    const next = !isOnline;
    const ok = await VideoCallService.setVolunteerOnline(next);
    if (ok) {
      setIsOnline(next);
      speak(next ? "Вы в сети. Ожидайте вызовов." : "Вы вышли из сети.");
    }
  };
  const insets = useSafeAreaInsets();

  const PAV_REGION = { latitude: 43.2389, longitude: 76.9096, latitudeDelta: 0.04, longitudeDelta: 0.04 };

  React.useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation(location);
      }
    })();
    fetchPlaces();
  }, [activeCategory]);

  const fetchPlaces = async () => {
    if (!isSupabaseConfigured()) return;
    setLoading(true);
    try {
      let query = supabase.from('locations').select('*');
      if (activeCategory !== 'all') query = query.eq('category', activeCategory);
      const { data, error } = await query;
      if (error) throw error;
      if (data && data.length > 0) { setPlaces(data); }
      else {
        const f = activeCategory === 'all' ? MOCK_PLACES : MOCK_PLACES.filter((p: any) => p.category === activeCategory);
        setPlaces(f);
      }
    } catch {
      const f = activeCategory === 'all' ? MOCK_PLACES : MOCK_PLACES.filter((p: any) => p.category === activeCategory);
      setPlaces(f);
    } finally { setLoading(false); }
  };

  const focusOnPlace = (place: any) => {
    setSelectedPlace(place);
    setIsFullMap(true);
    speak(`Открываю карту. ${place.name}. ${place.address}. Вы можете проложить маршрут.`);
  };

  const openDirections = (place: Place) => {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${place.latitude},${place.longitude}`;
    const label = place.name;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    }) || '';

    Linking.openURL(url);
  };

  const goToUserLocation = async () => {
    setIsLocating(true);
    try {
      const location = await Location.getCurrentPositionAsync({});
      setUserLocation(location);
      fullMapRef.current?.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLocating(false);
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'ramp': return 'figure.roll';
      case 'elevator': return 'arrow.up.and.down.and.sparkles';
      case 'parking': return 'p.square.fill';
      case 'toilet': return 'figure.and.child.holdinghands';
      case 'entrance': return 'door.left.hand.open';
      default: return 'mappin.and.ellipse';
    }
  };

  interface Place {
    id: string;
    name: string;
    address: string;
    category: string;
    latitude: number;
    longitude: number;
    rating: number;
    verified: boolean;
    distance: string;
    feature: string;
  }

  const filteredPlaces = (places as Place[]).filter(place =>
    place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    place.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleSearch = (expand: boolean) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsSearchExpanded(expand);
    if (!expand) {
      setSearchQuery('');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ flex: 1, opacity: isFullMap ? 0 : 1 }}>
        {/* Gradient Header */}
        <LinearGradient colors={Brand.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.headerGradient, { paddingTop: insets.top + 12 }]}>
          {/* Large Watermark Logo */}
          <View style={{ position: 'absolute', left: -160, top: insets.top - -20, opacity: 0.15, transform: [{ rotate: '-15deg' }] }} pointerEvents="none">
            <SamgaLogo size={500} color="#FFFFFF" />
          </View>

          <View style={styles.headerTop}>
            {!isSearchExpanded ? (
              <>
                <View style={styles.headerLeft}>
                  <View>
                    <Text style={[styles.headerTitle, { fontSize: 28 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>SAMGA</Text>
                    <Text style={[styles.headerSub, { fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansSemiBold') }]}>Доступный Алматы</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Pressable
                    style={[styles.searchBtn, activeElementId === 'search-btn' && styles.activeBorder]}
                    onPress={() => handlePress('search-btn', () => toggleSearch(true), 'Кнопка Поиск')}
                  >
                    <SymbolView name="magnifyingglass" size={18} tintColor="#FFFFFF" weight="semibold" />
                  </Pressable>
                </View>
              </>
            ) : (
              <View style={styles.searchBarActive}>
                <Pressable
                  onPress={() => handlePress('search-back', () => toggleSearch(false), 'Назад к карте')}
                  style={[styles.backBtn, activeElementId === 'search-back' && styles.activeBorder]}
                >
                  <SymbolView name="arrow.left" size={18} tintColor="#FFFFFF" weight="semibold" />
                </Pressable>
                <TextInput
                  style={[styles.searchInputActive, { fontSize: 16 * fontSizeMultiplier }]}
                  placeholder="Поиск мест..."
                  placeholderTextColor="rgba(255,255,255,0.7)"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  returnKeyType="search"
                  autoFocus
                />
                {searchQuery.length > 0 && (
                  <Pressable
                    onPress={() => handlePress('search-clear', () => setSearchQuery(''), 'Очистить поиск')}
                    style={[styles.clearSearchBtn, activeElementId === 'search-clear' && styles.activeBorder]}
                  >
                    <SymbolView name="xmark.circle.fill" size={16} tintColor="rgba(255,255,255,0.7)" />
                  </Pressable>
                )}
              </View>
            )}
          </View>

          <View style={[styles.mapCard, activeElementId === 'map-preview' && styles.activeBorder]}>
            <MapView
              ref={mapRef as any}
              style={StyleSheet.absoluteFill}
              initialRegion={PAV_REGION}
              showsUserLocation={!!userLocation}
              tintColor={Brand.primary}
              userInterfaceStyle="light"
              scrollEnabled={false}
              zoomEnabled={false}
            >
              {places.map((p: any) => (
                <Marker key={p.id} coordinate={{ latitude: p.latitude, longitude: p.longitude }} pinColor={Brand.primary} />
              ))}
              {params.lat && params.lng && (
                <Marker
                  coordinate={{ latitude: parseFloat(params.lat as string), longitude: parseFloat(params.lng as string) }}
                  pinColor="#FF3B30"
                  title={params.title as string || 'Скидка'}
                />
              )}
            </MapView>
            <Pressable
              style={[styles.expandBtn, activeElementId === 'map-expand' && styles.activeBorder]}
              onPress={() => handlePress('map-expand', () => setIsFullMap(true), 'Развернуть карту во весь экран')}
            >
              <SymbolView name="arrow.up.left.and.arrow.down.right" size={16} tintColor="#FFFFFF" weight="bold" />
            </Pressable>
          </View>
        </LinearGradient>

        {/* Segment Toggle */}
        <View style={styles.segmentRow}>
          <Pressable
            style={[styles.segmentBtn, activeTab === 'map' && styles.segmentBtnActive]}
            onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setActiveTab('map'); }}
          >
            <SymbolView name="map.fill" size={16} tintColor={activeTab === 'map' ? '#FFF' : Brand.primary} />
            <Text style={[styles.segmentTxt, activeTab === 'map' && styles.segmentTxtActive, { fontFamily: getFontFamily('sansBold') }]}>Карта</Text>
          </Pressable>
          <Pressable
            style={[styles.segmentBtn, activeTab === 'discounts' && styles.segmentBtnActive]}
            onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setActiveTab('discounts'); }}
          >
            <SymbolView name="tag.fill" size={16} tintColor={activeTab === 'discounts' ? '#FFF' : Brand.primary} />
            <Text style={[styles.segmentTxt, activeTab === 'discounts' && styles.segmentTxtActive, { fontFamily: getFontFamily('sansBold') }]}>Скидки</Text>
          </Pressable>
        </View>

        {activeTab === 'map' ? (
          <>
            {/* Categories */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catsScroll} contentContainerStyle={styles.catsContent}>
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                const elementId = `cat-${cat.id}`;
                return (
                  <Pressable
                    key={cat.id}
                    style={[
                      styles.chip,
                      { backgroundColor: active ? Brand.primary : Brand.primaryFaded, borderColor: active ? Brand.primary : 'rgba(33,130,252,0.12)' },
                      activeElementId === elementId && styles.activeBorder
                    ]}
                    onPress={() => handlePress(elementId, () => setActiveCategory(cat.id), `Категория ${cat.label}`)}
                  >
                    <SymbolView name={cat.icon as any} size={15} tintColor={active ? '#FFF' : Brand.primary} weight="bold" />
                    <Text style={[styles.chipLabel, { color: active ? '#FFF' : Brand.primary, fontSize: 14 * fontSizeMultiplier }]}>{cat.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Section */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontSizeMultiplier }]}>Рядом с вами</Text>
              <Pressable onPress={() => handlePress('see-all', () => { }, 'Показать все места')}>
                <Text style={{ color: Brand.primary, fontWeight: '700', fontSize: 14 * fontSizeMultiplier }}>Все</Text>
              </Pressable>
            </View>

            {/* Places */}
            <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: BottomTabInset + 20, gap: 12 }} showsVerticalScrollIndicator={false}>
              {loading ? (
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <Text style={{ color: colors.textSecondary, fontSize: 16 * fontSizeMultiplier }}>Загрузка...</Text>
                </View>
              ) : filteredPlaces.length === 0 ? (
                <View style={{ padding: 40, alignItems: 'center' }}>
                  <SymbolView name="magnifyingglass" size={32} tintColor={colors.textSecondary} style={{ marginBottom: 12, opacity: 0.5 }} />
                  <Text style={{ color: colors.textSecondary, textAlign: 'center', fontSize: 16 * fontSizeMultiplier }}>Ничего не найдено</Text>
                </View>
              ) : filteredPlaces.map((place: any) => (
                <Pressable
                  key={place.id}
                  style={({ pressed }) => [
                    styles.card,
                    { backgroundColor: colors.card, borderColor: colors.cardBorder, transform: [{ scale: pressed ? 0.98 : 1 }] },
                    activeElementId === `place-${place.id}` && styles.activeBorder
                  ]}
                  onPress={() => handlePress(`place-${place.id}`, () => focusOnPlace(place), `${place.name}. Адрес: ${place.address}. Особенность: ${place.feature || 'доступный вход'}`)}
                >
                  <View style={styles.cardIcon}>
                    <SymbolView name={getCategoryIcon(place.category) as any} size={22} tintColor={Brand.primary} />
                  </View>
                  <View style={styles.cardInfo}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={[styles.cardTitle, { color: colors.text, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]} numberOfLines={1}>{place.name}</Text>
                      {place.verified && <SymbolView name="checkmark.seal.fill" size={16} tintColor="#34C759" />}
                    </View>
                    <Text style={[styles.cardSub, { color: colors.textSecondary, fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>{place.address}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }}>
                      <SymbolView name="star.fill" size={11} tintColor="#FF9500" />
                      <Text style={[styles.cardRating, { color: colors.text, fontSize: 12 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>{place.rating}</Text>
                      <Text style={[styles.cardFeature, { color: colors.textSecondary, fontSize: 12 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>{place.feature || place.distance || ''}</Text>
                    </View>
                  </View>
                  <SymbolView name="chevron.right" size={14} tintColor={colors.textSecondary} weight="bold" />
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : (
          <>
            {/* Discount Categories */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catsScroll} contentContainerStyle={styles.catsContent}>
              {DISCOUNT_CATS.map(cat => {
                const active = discountCat === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    style={[
                      styles.chip,
                      { backgroundColor: active ? Brand.primary : Brand.primaryFaded, borderColor: active ? Brand.primary : 'rgba(33,130,252,0.12)' },
                    ]}
                    onPress={() => setDiscountCat(cat.id)}
                  >
                    <SymbolView name={cat.icon as any} size={15} tintColor={active ? '#FFF' : Brand.primary} weight="bold" />
                    <Text style={[styles.chipLabel, { color: active ? '#FFF' : Brand.primary, fontSize: 14 * fontSizeMultiplier }]}>{cat.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Discount Stats */}
            <View style={styles.discountStats}>
              <View style={styles.dStat}><Text style={[styles.dStatNum, { fontFamily: getFontFamily('headExtraBold') }]}>{DISCOUNTS.length}</Text><Text style={[styles.dStatLbl, { fontFamily: getFontFamily('sansBold') }]}>Скидок</Text></View>
              <View style={styles.dStatDiv} />
              <View style={styles.dStat}><Text style={[styles.dStatNum, { fontFamily: getFontFamily('headExtraBold') }]}>12</Text><Text style={[styles.dStatLbl, { fontFamily: getFontFamily('sansBold') }]}>Мест</Text></View>
              <View style={styles.dStatDiv} />
              <View style={styles.dStat}><Text style={[styles.dStatNum, { fontFamily: getFontFamily('headExtraBold') }]}>100%</Text><Text style={[styles.dStatLbl, { fontFamily: getFontFamily('sansBold') }]}>Выгода</Text></View>
            </View>

            {/* Discounts List */}
            <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: BottomTabInset + 20, gap: 12 }} showsVerticalScrollIndicator={false}>
              {(discountCat === 'all' ? DISCOUNTS : DISCOUNTS.filter(d => d.category === discountCat)).map(d => (
                <Pressable
                  key={d.id}
                  onPress={() => router.push({ pathname: '/discount/[id]', params: { id: d.id } })}
                  style={({ pressed }) => [
                    styles.card,
                    { backgroundColor: colors.card, borderColor: colors.cardBorder, transform: [{ scale: pressed ? 0.98 : 1 }] },
                  ]}
                >
                  <View style={styles.cardIcon}>
                    <SymbolView name={d.icon as any} size={22} tintColor={Brand.primary} />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={[styles.cardTitle, { color: colors.text, fontSize: 16 * fontSizeMultiplier }]}>{d.title}</Text>
                    <Text style={[styles.cardSub, { color: colors.textSecondary, fontSize: 13 * fontSizeMultiplier }]}>{d.company}</Text>
                    <Text style={{ fontSize: 12, color: colors.textSecondary, opacity: 0.7 }}>{d.forWhom}</Text>
                  </View>
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountBadgeText}>-{d.percent}%</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}
      </View>

      {/* Full Map */}
      {isFullMap && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background, zIndex: 1000 }]}>
          <MapView
            ref={fullMapRef as any}
            style={StyleSheet.absoluteFill}
            initialRegion={PAV_REGION}
            showsUserLocation={!!userLocation}
            tintColor={Brand.primary}
            userInterfaceStyle="light"
            onPress={() => setSelectedPlace(null)}
          >
            {filteredPlaces.map((p: Place) => (
              <Marker
                key={p.id}
                coordinate={{ latitude: p.latitude, longitude: p.longitude }}
                title={p.name}
                description={p.address}
                pinColor={Brand.primary}
                onPress={(e) => {
                  e.stopPropagation();
                  setSelectedPlace(p);
                }}
              />
            ))}
          </MapView>
          <SafeAreaView style={styles.fullMapBar} edges={['top']}>
            <Pressable
              style={[styles.closeBtn, activeElementId === 'map-close' && styles.activeBorder]}
              onPress={() => handlePress('map-close', () => {
                setIsFullMap(false);
                setSelectedPlace(null);
              }, 'Закрыть карту')}
            >
              <SymbolView name="xmark" size={20} tintColor={colors.text} weight="bold" />
            </Pressable>
            <Pressable
              style={[styles.fullMapInfo, activeElementId === 'map-info' && styles.activeBorder]}
              onPress={() => handlePress('map-info', () => { }, `На карте показано ${places.length} объектов`)}
            >
              <Text style={[styles.fullMapTitle, { color: colors.text, fontSize: 16 * fontSizeMultiplier }]}>Карта Алматы</Text>
              <Text style={{ fontSize: 12, color: colors.textSecondary }}>{places.length} объектов</Text>
            </Pressable>
            <Pressable
              style={[styles.locationBtn, activeElementId === 'user-loc' && styles.activeBorder]}
              onPress={() => handlePress('user-loc', goToUserLocation, 'Моё местоположение')}
            >
              <SymbolView name={isLocating ? "circle.dotted" : "location.fill"} size={20} tintColor={Brand.primary} />
            </Pressable>
          </SafeAreaView>

          {selectedPlace && (
            <View style={styles.selectedPlaceCardWrapper}>
              <LinearGradient
                colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
                style={styles.selectedPlaceCard}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.cardIconSmall}>
                    <SymbolView name={getCategoryIcon(selectedPlace.category) as any} size={18} tintColor={Brand.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>{selectedPlace.name}</Text>
                    <Text style={[styles.cardSub, { color: colors.textSecondary }]} numberOfLines={1}>{selectedPlace.address}</Text>
                  </View>
                  <Pressable onPress={() => setSelectedPlace(null)} style={styles.cardCloseBtn}>
                    <SymbolView name="xmark.circle.fill" size={20} tintColor={colors.textSecondary} />
                  </Pressable>
                </View>

                <View style={styles.cardDetails}>
                  <View style={styles.detailItem}>
                    <SymbolView name="star.fill" size={12} tintColor="#FF9500" />
                    <Text style={[styles.detailText, { color: colors.text }]}>{selectedPlace.rating}</Text>
                  </View>
                  <View style={styles.detailDivider} />
                  <View style={styles.detailItem}>
                    <SymbolView name="figure.roll" size={12} tintColor={Brand.primary} />
                    <Text style={[styles.detailText, { color: colors.text }]}>{selectedPlace.feature || 'Доступно'}</Text>
                  </View>
                  <View style={styles.detailDivider} />
                  <View style={styles.detailItem}>
                    <SymbolView name="location.fill" size={12} tintColor={colors.textSecondary} />
                    <Text style={[styles.detailText, { color: colors.textSecondary }]}>{selectedPlace.distance || '1.2 км'}</Text>
                  </View>
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.routeBtn,
                    { backgroundColor: Brand.primary, transform: [{ scale: pressed ? 0.96 : 1 }] }
                  ]}
                  onPress={() => handlePress('route-btn', () => openDirections(selectedPlace), 'Проложить маршрут')}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                    <>
                      <SymbolView name="arrow.triangle.turn.up.right.circle.fill" size={20} tintColor="#FFF" weight="bold" />
                      <Text style={styles.routeBtnText}>Проложить маршрут</Text>
                    </>
                </Pressable>
              </LinearGradient>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  segmentRow: { flexDirection: 'row', marginHorizontal: Spacing.four, marginTop: 16, backgroundColor: Brand.primaryFaded, borderRadius: BorderRadius.full, padding: 4 },
  segmentBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: BorderRadius.full },
  segmentBtnActive: { backgroundColor: Brand.primary, ...Platform.select({ ios: { shadowColor: Brand.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 6 }, android: { elevation: 4 } }) },
  segmentTxt: { fontSize: 15, color: Brand.primary },
  segmentTxtActive: { color: '#FFF' },
  discountStats: { flexDirection: 'row', marginHorizontal: Spacing.four, marginTop: 12, backgroundColor: Brand.primaryFaded, borderRadius: BorderRadius.lg, paddingVertical: 12, alignItems: 'center' },
  dStat: { flex: 1, alignItems: 'center' },
  dStatNum: { fontSize: 20, color: Brand.primary },
  dStatLbl: { fontSize: 10, color: 'rgba(33,130,252,0.6)', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  dStatDiv: { width: 1, height: 24, backgroundColor: 'rgba(33,130,252,0.15)' },
  discountBadge: { backgroundColor: Brand.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: BorderRadius.md },
  discountBadgeText: { color: '#FFF', fontSize: 15 },
  headerGradient: { paddingTop: Spacing.three, paddingHorizontal: Spacing.four, paddingBottom: Spacing.four, borderBottomLeftRadius: BorderRadius.xl, borderBottomRightRadius: BorderRadius.xl },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 28, color: '#FFF', letterSpacing: -0.5 },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  searchBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  searchBarActive: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: BorderRadius.full, paddingHorizontal: 12, height: 44, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  backBtn: { padding: 4, marginRight: 8 },
  searchInputActive: { flex: 1, color: '#FFFFFF', fontSize: 15, height: '100%' },
  clearSearchBtn: { padding: 4 },
  mapCard: { marginTop: 16, borderRadius: BorderRadius.lg, overflow: 'hidden', height: 180, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  expandBtn: { position: 'absolute', top: 12, right: 12, width: 36, height: 36, borderRadius: 12, backgroundColor: Brand.primary, justifyContent: 'center', alignItems: 'center', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 }, android: { elevation: 4 } }) },
  catsScroll: { maxHeight: 52, marginTop: 20 },
  catsContent: { paddingHorizontal: Spacing.four, gap: 8 },
  chip: { height: 38, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderRadius: BorderRadius.full, gap: 6, borderWidth: 1.5 },
  chipLabel: { fontSize: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.four, marginTop: 20, marginBottom: 12 },
  sectionTitle: { fontSize: 20, letterSpacing: -0.5 },
  list: { flex: 1, paddingHorizontal: Spacing.four },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: BorderRadius.xl, borderWidth: 1, gap: 14, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 16 }, android: { elevation: 3 } }) },
  cardIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: Brand.primaryFaded, justifyContent: 'center', alignItems: 'center' },
  cardInfo: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 16, flexShrink: 1 },
  cardSub: { fontSize: 13 },
  cardRating: { fontSize: 13 },
  cardFeature: { fontSize: 12 },
  fullMapBar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.four, paddingTop: 8, gap: 12 },
  closeBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.9)', justifyContent: 'center', alignItems: 'center', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }, android: { elevation: 3 } }) },
  fullMapInfo: { flex: 1, backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 22 },
  fullMapTitle: { fontSize: 16 },
  activeBorder: {
    borderWidth: 3,
    borderColor: '#FFD700',
    borderRadius: BorderRadius.lg,
  },
  selectedPlaceCardWrapper: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 28 : 40, // Sitting right on the tab bar
    left: 16,
    right: 16,
    zIndex: 1001,
  },
  locationBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }, android: { elevation: 3 } })
  },
  selectedPlaceCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  cardIconSmall: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Brand.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardCloseBtn: {
    padding: 4,
  },
  cardDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 13,
  },
  detailDivider: {
    width: 1,
    height: 12,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  routeBtn: {
    height: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  routeBtnText: {
    color: '#FFF',
    fontSize: 16,
  },
});

import React, { useState, useEffect } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from '@/components/ui/SymbolView';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BottomTabInset, Brand, BorderRadius, Colors, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { useGamification } from '@/context/GamificationContext';
import { ADVANCED_COURSES } from '@/data/mockData';

const CATEGORIES = [
  { id: 'all', label: 'Все специальности' },
  { id: 'favorites', label: 'Избранные' },
  { id: 'it', label: 'Программное обеспечение' },
  { id: 'tourism', label: 'Туризм' },
  { id: 'hotel', label: 'Гостиничный бизнес' },
  { id: 'hair', label: 'Парикмахерское искусство' },
  { id: 'fashion', label: 'Швейное производство' },
  { id: 'cleaning', label: 'Химическая чистка' },
];

export const COURSE_IMAGES: Record<string, any> = {
  '1': require('../../../assets/images/courses/course_1.jpg'),
  '2': require('../../../assets/images/courses/course_2.png'),
  '3': require('../../../assets/images/courses/course_3.png'),
  '4': require('../../../assets/images/courses/course_4.png'),
  '5': require('../../../assets/images/courses/course_5.png'),
  '6': require('../../../assets/images/courses/course_6.png'),
};

export default function EducationScreen() {
  const colors = Colors.light;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { handlePress, activeElementId, fontSizeMultiplier, getFontFamily, speak } = useAccessibility();
  const gamification = useGamification();

  const [activeCat, setActiveCat] = useState('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  // Mock user profile
  const userDisability = 'none';
  const userInterest = 'it';

  useEffect(() => {
    AsyncStorage.getItem('user-favorites').then(saved => {
      if (saved) {
        try { setFavorites(JSON.parse(saved)); } catch(e) {}
      }
    });
    speak("Специальности колледжа. Выбери направление обучения.");
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('user-favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(fid => fid !== id));
      speak("Удалено из избранного");
    } else {
      setFavorites([...favorites, id]);
      speak("Добавлено в избранное");
    }
  };

  const sortedCourses = [...ADVANCED_COURSES].sort((a, b) => {
    if (a.category === userInterest && b.category !== userInterest) return -1;
    if (b.category === userInterest && a.category !== userInterest) return 1;
    const aAdapt = a.adaptations.includes(userDisability);
    const bAdapt = b.adaptations.includes(userDisability);
    if (aAdapt && !bAdapt) return -1;
    if (!aAdapt && bAdapt) return 1;
    return 0;
  });

  const displayedCourses = sortedCourses.filter(c => {
    if (activeCat === 'all') return true;
    if (activeCat === 'favorites') return favorites.includes(c.id);
    return c.category === activeCat;
  });

  const badgeLabels: Record<string, string> = { free: 'Бесплатно', new: 'Новое', popular: 'Популярное' };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: BottomTabInset + 40 }} showsVerticalScrollIndicator={false}>
        {/* Header with Gamification Widget */}
        <View style={{ paddingTop: insets.top + 16, paddingHorizontal: Spacing.four, marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
            <View style={[styles.statBox, { borderColor: 'rgba(0,0,0,0.05)' }]}>
              <View style={[styles.statIconWrap, { backgroundColor: 'rgba(0,122,255,0.15)' }]}>
                <SymbolView name="star.fill" size={22} tintColor={Brand.primary} />
              </View>
              <View>
                <Text style={{ fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: Brand.primary }}>{gamification.xp} XP</Text>
                <Text style={{ fontSize: 11 * fontSizeMultiplier, color: colors.textSecondary, fontFamily: getFontFamily('sansBold'), textTransform: 'uppercase' }}>Опыт</Text>
              </View>
            </View>
            
            <View style={[styles.statBox, { borderColor: 'rgba(0,0,0,0.05)' }]}>
              <View style={[styles.statIconWrap, { backgroundColor: 'rgba(255,149,0,0.15)' }]}>
                <SymbolView name="flame.fill" size={22} tintColor="#FF9500" />
              </View>
              <View>
                <Text style={{ fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: '#FF9500' }}>{gamification.streak} 🔥</Text>
                <Text style={{ fontSize: 11 * fontSizeMultiplier, color: colors.textSecondary, fontFamily: getFontFamily('sansBold'), textTransform: 'uppercase' }}>Серия дней</Text>
              </View>
            </View>

            <View style={[styles.statBox, { borderColor: 'rgba(0,0,0,0.05)' }]}>
              <View style={[styles.statIconWrap, { backgroundColor: 'rgba(255,45,85,0.15)' }]}>
                <SymbolView name="trophy.fill" size={22} tintColor="#FF2D55" />
              </View>
              <View>
                <Text style={{ fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: '#FF2D55' }}>{gamification.xpInCurrentLevel}/{gamification.xpForNextLevel}</Text>
                <Text style={{ fontSize: 11 * fontSizeMultiplier, color: colors.textSecondary, fontFamily: getFontFamily('sansBold'), textTransform: 'uppercase' }}>До награды</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Continue Learning */}
        {gamification.startedCourses.length > 0 && (
          <View style={{ paddingHorizontal: Spacing.four, marginBottom: 32 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <SymbolView name="clock.fill" size={24} tintColor={Brand.primary} />
              <Text style={{ fontSize: 24 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: colors.text }}>Продолжить обучение</Text>
            </View>
            
            {gamification.startedCourses.map((cid) => {
              const course = ADVANCED_COURSES.find(c => c.id === cid);
              if (!course) return null;
              const allLessons = (course as any).modules?.flatMap((m: any) => m.lessons) || [];
              const totalLessons = allLessons.length;
              const progress = gamification.getCourseProgress(cid, totalLessons);
              const completedCount = gamification.getCompletedLessonsCount(cid);
              const nextLessonId = gamification.getNextLesson(cid, allLessons.map((l: any) => l.id));
              
              let nextModuleIdx = 0; let nextLessonIdx = 0;
              if (nextLessonId) {
                for (let mi = 0; mi < (course as any).modules.length; mi++) {
                  const lIdx = (course as any).modules[mi].lessons.findIndex((l: any) => l.id === nextLessonId);
                  if (lIdx !== -1) { nextModuleIdx = mi; nextLessonIdx = lIdx; break; }
                }
              }

              const isCompleted = progress === 100;
              const borderColor = isCompleted ? '#34C759' : Brand.primary;

              return (
                <Pressable
                  key={`continue-${course.id}`}
                  onPress={() => handlePress(`cont-${course.id}`, () => router.push(`/course/${course.id}`), `Продолжить курс: ${course.title}`)}
                  style={{ borderWidth: 2, borderColor, borderRadius: 24, padding: 24, backgroundColor: colors.card, marginBottom: 16 }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <View style={{ backgroundColor: borderColor, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
                      <Text style={{ color: 'white', fontFamily: getFontFamily('sansBold'), fontSize: 12 * fontSizeMultiplier }}>
                        {isCompleted ? '✅ Завершён' : `Модуль ${nextModuleIdx + 1}, Урок ${nextLessonIdx + 1}`}
                      </Text>
                    </View>
                    <SymbolView name="chevron.right" size={20} tintColor={borderColor} />
                  </View>
                  <Text style={{ fontSize: 20 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: colors.text, marginBottom: 24 }}>{course.title}</Text>
                  
                  <View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text style={{ color: colors.textSecondary, fontFamily: getFontFamily('sansBold'), fontSize: 14 * fontSizeMultiplier }}>Прогресс ({completedCount}/{totalLessons})</Text>
                      <Text style={{ color: borderColor, fontFamily: getFontFamily('sansBold'), fontSize: 14 * fontSizeMultiplier }}>{progress}%</Text>
                    </View>
                    <View style={{ height: 8, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                      <LinearGradient colors={isCompleted ? ['#34C759', '#30D158'] : ['#007AFF', '#5AC8FA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${progress}%`, height: '100%', borderRadius: 4 }} />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catsScroll} contentContainerStyle={styles.catsContent}>
          {CATEGORIES.map(cat => {
            const active = activeCat === cat.id;
            const elementId = `edu-cat-${cat.id}`;
            return (
              <Pressable 
                key={cat.id} 
                style={[
                  styles.chip, 
                  { backgroundColor: active ? Brand.primary : 'rgba(255,255,255,0.6)', borderColor: active ? Brand.primary : 'rgba(0,0,0,0.08)' },
                  activeElementId === elementId && styles.activeBorder
                ]} 
                onPress={() => handlePress(elementId, () => setActiveCat(cat.id), `Выбрана категория ${cat.label}`)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={[styles.chipLabel, { color: active ? '#FFF' : colors.text, fontSize: 14 * fontSizeMultiplier }]}>{cat.label}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Courses List */}
        <View style={{ paddingHorizontal: Spacing.four, marginTop: 24, gap: 24 }}>
          {displayedCourses.length === 0 && (
            <Text style={{ textAlign: 'center', color: colors.textSecondary, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), padding: 32 }}>Нет курсов в этой категории.</Text>
          )}
          {displayedCourses.map(course => {
            const isRecommended = course.category === userInterest || course.adaptations.includes(userDisability);
            const isFav = favorites.includes(course.id);
            const isStarted = gamification.isCourseStarted(course.id);

            return (
              <Pressable
                key={course.id}
                onPress={() => handlePress(`course-${course.id}`, () => router.push(`/course/${course.id}`), `Открываю курс: ${course.title}`)}
                style={{ 
                  backgroundColor: colors.card, 
                  borderRadius: 24, 
                  overflow: 'hidden', 
                  borderWidth: isRecommended ? 2 : 1, 
                  borderColor: isRecommended ? Brand.primary : colors.cardBorder,
                  ...(Platform.OS === 'ios' ? { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 24 } : { elevation: 4 })
                }}
              >
                {/* Cover */}
                <View style={{ height: 220, backgroundColor: Brand.primaryFaded, justifyContent: 'center', alignItems: 'center' }}>
                  {COURSE_IMAGES[course.id] ? (
                    <Image source={COURSE_IMAGES[course.id]} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
                  ) : (
                    <LinearGradient colors={Brand.gradient} style={{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                      <SymbolView name="book.fill" size={64} tintColor="white" style={{ opacity: 0.5 }} />
                    </LinearGradient>
                  )}
                  {/* Subtle shadow overlay */}
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.2)']} style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%' }} />

                  {/* Fav Button */}
                  <Pressable
                    onPress={() => {
                      handlePress(`fav-${course.id}`, () => toggleFavorite(course.id), isFav ? 'Удалено из избранного' : 'Добавлено в избранное');
                    }}
                    style={{ position: 'absolute', top: 16, right: 16, backgroundColor: isFav ? colors.card : 'rgba(255,255,255,0.2)', padding: 10, borderRadius: 22, borderWidth: 1, borderColor: isFav ? 'transparent' : 'rgba(255,255,255,0.3)' }}
                  >
                    <SymbolView name={isFav ? "heart.fill" : "heart"} size={22} tintColor={isFav ? '#FF2D55' : '#FFF'} />
                  </Pressable>
                </View>

                {/* Info */}
                <View style={{ padding: 24 }}>
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                    <View style={{ backgroundColor: 'rgba(0,0,0,0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
                      <Text style={{ fontFamily: getFontFamily('sansBold'), fontSize: 12 * fontSizeMultiplier, color: colors.text }}>{badgeLabels[course.badge] || course.badge}</Text>
                    </View>
                    {isRecommended && (
                      <View style={{ backgroundColor: Brand.primaryFaded, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
                        <Text style={{ fontFamily: getFontFamily('sansBold'), fontSize: 12 * fontSizeMultiplier, color: '#0056b3' }}>Рекомендация</Text>
                      </View>
                    )}
                  </View>
                  
                  <Text style={{ fontSize: 22 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: colors.text, marginBottom: 12 }}>{course.title}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium'), lineHeight: 24, marginBottom: 24 }}>{course.desc}</Text>
                
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20, borderTopWidth: 1, borderColor: 'rgba(0,0,0,0.05)' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <SymbolView name="clock.fill" size={16} tintColor={colors.textSecondary} />
                      <Text style={{ color: colors.textSecondary, fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }}>{course.duration}</Text>
                    </View>
                    
                    <Pressable
                      onPress={() => {
                        if (!gamification.isCourseStarted(course.id)) gamification.startCourse(course.id);
                        handlePress(`start-${course.id}`, () => router.push(`/course/${course.id}`), `Открываю курс: ${course.title}`);
                      }}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: isStarted ? 'rgba(0,122,255,0.1)' : Brand.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 }}
                    >
                      <Text style={{ color: isStarted ? Brand.primary : 'white', fontFamily: getFontFamily('sansBold'), fontSize: 14 * fontSizeMultiplier }}>{isStarted ? 'Продолжить' : 'Начать курс'}</Text>
                      <SymbolView name="chevron.right" size={14} tintColor={isStarted ? Brand.primary : 'white'} />
                    </Pressable>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  activeBorder: {
    borderWidth: 3,
    borderColor: '#FFD700',
  },
  catsScroll: { maxHeight: 52, marginBottom: 24 },
  catsContent: { paddingHorizontal: Spacing.four, gap: 8 },
  chip: { height: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, borderRadius: 22, borderWidth: 1 },
  chipLabel: { fontSize: 14, fontFamily: 'Manrope_700Bold' },
  statBox: { flex: 1, minWidth: 110, padding: 12, borderRadius: 16, backgroundColor: Colors.light.card, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  statIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }
});

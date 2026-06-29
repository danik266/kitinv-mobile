import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, TextInput, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from '@/components/ui/SymbolView';
import { LinearGradient } from 'expo-linear-gradient';

import { Brand, Colors, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { useGamification, XP_PER_LESSON } from '@/context/GamificationContext';
import { ADVANCED_COURSES } from '@/data/mockData';
import { LESSON_CONTENT } from '@/data/courseContent';
import { ALL_COURSES_DATA } from '@/data/courses';
import SmartSubtitlePlayer from '@/components/SmartSubtitlePlayer';

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { speak, getFontFamily, fontSizeMultiplier } = useAccessibility();
  const gamification = useGamification();
  const colors = Colors.light;

  const courseId = id as string;
  const course = ADVANCED_COURSES.find(c => c.id === courseId) || ADVANCED_COURSES[0];
  
  const modules = (course as any).modules || [];
  const allLessonsInfo = modules.flatMap((m: any) => m.lessons) || [];
  
  const [currentLessonId, setCurrentLessonId] = useState(allLessonsInfo[0]?.id || 'l1');
  const [activeTab, setActiveTab] = useState<'theory' | 'video' | 'practice' | 'quiz'>('theory');

  // Interactive states
  const [isExplained, setIsExplained] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [explainedText, setExplainedText] = useState<string | null>(null);
  const [practiceAnswer, setPracticeAnswer] = useState('');
  const [practiceStatus, setPracticeStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [adaptiveLoading, setAdaptiveLoading] = useState(false);

  const [showLevelUp, setShowLevelUp] = useState(false);
  const [lessonJustCompleted, setLessonJustCompleted] = useState(false);

  const courseData = ALL_COURSES_DATA[course.id] || LESSON_CONTENT[course.id] || {};
  const lessonContent = courseData[currentLessonId] || {};
  
  const currentLessonIndex = allLessonsInfo.findIndex((l: any) => l.id === currentLessonId);
  const nextLesson = currentLessonIndex < allLessonsInfo.length - 1 ? allLessonsInfo[currentLessonIndex + 1] : null;

  useEffect(() => {
    setActiveTab('theory');
    setIsExplained(false);
    setIsExplaining(false);
    setExplainedText(null);
    setPracticeAnswer('');
    setPracticeStatus('idle');
    setQuizAnswers({});
    setQuizSubmitted(false);
    setAdaptiveLoading(false);
  }, [currentLessonId]);

  const handleExplain = async () => {
    if (isExplained) {
      setIsExplained(false);
      return;
    }
    
    if (explainedText) {
      setIsExplained(true);
      return;
    }

    const textToExplain = lessonContent.theory?.join('\n') || '';
    if (!textToExplain) return;

    setIsExplaining(true);
    speak("AI обрабатывает текст...");

    // Fallback function to use mock data
    setTimeout(() => {
      let fallbackText = '';
      
      if (lessonContent.aiSimplifications) {
        if (Array.isArray(lessonContent.aiSimplifications)) {
          fallbackText += lessonContent.aiSimplifications.join('\n\n');
        } else {
          fallbackText += Object.values(lessonContent.aiSimplifications).join('\n\n');
        }
      } else {
        fallbackText = 'Для данного урока упрощенный материал еще не загружен.';
      }

      setExplainedText(fallbackText);
      setIsExplained(true);
      setIsExplaining(false);
      speak("Упрощенный вариант готов.");
    }, 1000);
  };

  const checkPractice = () => {
    if (!lessonContent.practice || !lessonContent.practice[0]) return;
    const expected = lessonContent.practice[0].expected;
    const isCorrect = Array.isArray(expected) 
      ? expected.includes(practiceAnswer.trim())
      : practiceAnswer.trim() === expected;
    
    setPracticeStatus(isCorrect ? 'success' : 'error');
    if (isCorrect) speak("Отлично! Задание выполнено верно.");
    else speak("Ошибка. Попробуйте еще раз.");
  };

  const submitQuiz = () => {
    setQuizSubmitted(true);
    setAdaptiveLoading(true);
    speak("Анализирую результаты теста...");
    setTimeout(() => {
      setAdaptiveLoading(false);
      speak("Анализ завершен. Рекомендации готовы.");
    }, 2500);
  };

  const handleCompleteLesson = () => {
    if (!courseId) return;
    const prevLevel = gamification.level;
    gamification.completeLesson(courseId, currentLessonId);
    setLessonJustCompleted(true);
    speak('Урок завершён! Получено 50 XP.');
    setTimeout(() => {
      if (gamification.level > prevLevel) {
        setShowLevelUp(true);
        speak(`Поздравляем! Вы достигли уровня ${gamification.level}!`);
        setTimeout(() => setShowLevelUp(false), 3000);
      }
    }, 100);
  };

  const TabButton = ({ id, icon, label }: { id: any, icon: any, label: string }) => {
    const active = activeTab === id;
    return (
      <Pressable 
        onPress={() => setActiveTab(id)}
        style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: active ? Brand.primary : 'transparent' }}
      >
        <SymbolView name={icon} size={20} tintColor={active ? Brand.primary : colors.textSecondary} style={{ marginBottom: 4 }} />
        <Text style={{ fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), color: active ? Brand.primary : colors.textSecondary }}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: insets.top, paddingBottom: 16, paddingHorizontal: Spacing.four, borderBottomWidth: 1, borderBottomColor: colors.cardBorder, backgroundColor: colors.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <SymbolView name="chevron.left" size={20} tintColor={Brand.primary} />
          <Text style={{ color: Brand.primary, fontFamily: getFontFamily('sansBold'), fontSize: 16 * fontSizeMultiplier }}>Назад</Text>
        </Pressable>
        <Text style={{ fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: colors.text }}>
          {course.title.length > 20 ? course.title.substring(0, 20) + '...' : course.title}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: Spacing.four, paddingBottom: insets.bottom + 40 }}>
        {/* Gamification Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.card, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.cardBorder, marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <SymbolView name="star.fill" size={18} tintColor={Brand.primary} />
              <Text style={{ fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), color: Brand.primary }}>{gamification.xp} XP</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <SymbolView name="flame.fill" size={18} tintColor="#FF9500" />
              <Text style={{ fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), color: '#FF9500' }}>{gamification.streak} 🔥</Text>
            </View>
          </View>
          <View style={{ backgroundColor: colors.backgroundElement, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 80, height: 6, backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 3, overflow: 'hidden' }}>
              <LinearGradient colors={Brand.gradient} style={{ width: `${(gamification.xpInCurrentLevel / gamification.xpForNextLevel) * 100}%`, height: '100%' }} start={{x:0,y:0}} end={{x:1,y:0}} />
            </View>
          </View>
        </View>

        {/* Content Area */}
        <View style={{ backgroundColor: colors.card, borderRadius: 20, borderWidth: 1, borderColor: colors.cardBorder, overflow: 'hidden', marginBottom: 32 }}>
          {/* Tabs */}
          <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.cardBorder }}>
            <TabButton id="theory" icon="doc.text.fill" label="Теория" />
            <TabButton id="video" icon="play.rectangle.fill" label="Видео" />
            <TabButton id="practice" icon="terminal.fill" label="Практика" />
            <TabButton id="quiz" icon="checkmark.shield.fill" label="Тест" />
          </View>

          <View style={{ padding: 24 }}>
            {activeTab === 'theory' && (
              <View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                  <Text style={{ flex: 1, fontSize: 24 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: colors.text, paddingRight: 16 }}>{allLessonsInfo[currentLessonIndex]?.title}</Text>
                  {lessonContent.theory && lessonContent.theory.length > 0 && (
                    <Pressable 
                      onPress={handleExplain}
                      disabled={isExplaining}
                      style={{ backgroundColor: Brand.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: isExplaining ? 0.7 : 1 }}
                    >
                      <SymbolView name="sparkles" size={16} tintColor="white" />
                      <Text style={{ color: 'white', fontFamily: getFontFamily('sansBold'), fontSize: 13 * fontSizeMultiplier }}>AI</Text>
                    </Pressable>
                  )}
                </View>

                {lessonContent.theory ? lessonContent.theory.map((paragraph: string, idx: number) => (
                  <Text key={idx} style={{ fontSize: 16 * fontSizeMultiplier, lineHeight: 26, fontFamily: getFontFamily('sansMedium'), color: colors.text, marginBottom: 16 }}>
                    {paragraph}
                  </Text>
                )) : (
                  <Text style={{ fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium'), color: colors.textSecondary }}>Контент для этого раздела в разработке.</Text>
                )}

                {/* Complete Lesson Button */}
                {courseId && !gamification.isLessonCompleted(courseId, currentLessonId) && !lessonJustCompleted ? (
                  <Pressable
                    onPress={handleCompleteLesson}
                    style={{ marginTop: 24, paddingVertical: 16, borderRadius: 16, backgroundColor: '#34C759', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}
                  >
                    <SymbolView name="checkmark.circle.fill" size={22} tintColor="white" />
                    <Text style={{ color: 'white', fontFamily: getFontFamily('headExtraBold'), fontSize: 16 * fontSizeMultiplier }}>Завершить урок (+{XP_PER_LESSON} XP)</Text>
                  </Pressable>
                ) : lessonJustCompleted || (courseId && gamification.isLessonCompleted(courseId, currentLessonId)) ? (
                  <View style={{ marginTop: 24, paddingVertical: 16, borderRadius: 16, backgroundColor: 'rgba(52,199,89,0.1)', borderWidth: 2, borderColor: '#34C759', alignItems: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                      <SymbolView name="checkmark.circle.fill" size={22} tintColor="#34C759" />
                      <Text style={{ color: '#34C759', fontFamily: getFontFamily('headExtraBold'), fontSize: 16 * fontSizeMultiplier }}>Урок пройден! ✨</Text>
                    </View>
                    {nextLesson && (
                      <Pressable
                        onPress={() => { setCurrentLessonId(nextLesson.id); setLessonJustCompleted(false); }}
                        style={{ backgroundColor: Brand.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}
                      >
                        <Text style={{ color: 'white', fontFamily: getFontFamily('sansBold'), fontSize: 15 * fontSizeMultiplier }}>Следующий урок</Text>
                        <SymbolView name="arrow.right" size={16} tintColor="white" />
                      </Pressable>
                    )}
                  </View>
                ) : null}
              </View>
            )}

            {activeTab === 'video' && (
              <View>
                {lessonContent.youtubeId ? (
                  <View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                      <SymbolView name="captions.bubble.fill" size={18} tintColor={Brand.primary} />
                      <Text style={{ color: Brand.primary, fontFamily: getFontFamily('sansBold'), fontSize: 14 * fontSizeMultiplier }}>Smart Subtitle System Активна</Text>
                    </View>
                    <SmartSubtitlePlayer 
                      youtubeId={lessonContent.youtubeId} 
                      subtitles={lessonContent.subtitles || []}
                      onExplain={(text) => {
                        setExplainedText(text);
                        setIsExplained(true);
                      }}
                    />
                  </View>
                ) : (
                  <View style={{ backgroundColor: colors.backgroundElement, borderWidth: 2, borderColor: colors.cardBorder, borderStyle: 'dashed', borderRadius: 16, height: 300, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
                    <SymbolView name="video.slash.fill" size={48} tintColor={colors.textSecondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                    <Text style={{ fontFamily: getFontFamily('headExtraBold'), fontSize: 20 * fontSizeMultiplier, color: colors.textSecondary, marginBottom: 8, textAlign: 'center' }}>Видео скоро появится</Text>
                    <Text style={{ fontFamily: getFontFamily('sansMedium'), fontSize: 15 * fontSizeMultiplier, color: colors.textSecondary, textAlign: 'center' }}>Автор еще не загрузил видео для этого урока.</Text>
                  </View>
                )}
              </View>
            )}

            {activeTab === 'practice' && (
              <View>
                {lessonContent.practice && lessonContent.practice.length > 0 ? (
                  <View>
                    <Text style={{ fontSize: 22 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: colors.text, marginBottom: 16 }}>Практическое задание</Text>
                    <View style={{ backgroundColor: Brand.primaryFaded, padding: 16, borderRadius: 12, marginBottom: 24 }}>
                      <Text style={{ color: Brand.primary, fontFamily: getFontFamily('sansMedium'), fontSize: 16 * fontSizeMultiplier, lineHeight: 24 }}>{lessonContent.practice[0].task}</Text>
                    </View>
                    
                    <View style={{ marginBottom: 16 }}>
                      {lessonContent.practice[0].type === 'code' ? (
                        <View style={{ backgroundColor: '#1e1e1e', borderRadius: 12, padding: 16 }}>
                          <Text style={{ position: 'absolute', top: -10, left: 16, backgroundColor: colors.card, paddingHorizontal: 8, fontSize: 12 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), color: colors.textSecondary }}>{lessonContent.practice[0].filename || 'main.py'}</Text>
                          <TextInput 
                            value={practiceAnswer}
                            onChangeText={setPracticeAnswer}
                            placeholder="Напишите код здесь..."
                            placeholderTextColor="#666"
                            multiline
                            style={{ color: '#d4d4d4', fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 16 * fontSizeMultiplier, minHeight: 120, textAlignVertical: 'top' }}
                          />
                        </View>
                      ) : (
                        <TextInput 
                          value={practiceAnswer}
                          onChangeText={setPracticeAnswer}
                          placeholder="Напишите ваш ответ..."
                          placeholderTextColor={colors.textSecondary}
                          multiline
                          style={{ backgroundColor: colors.backgroundElement, color: colors.text, fontFamily: getFontFamily('sansMedium'), fontSize: 16 * fontSizeMultiplier, minHeight: 100, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.cardBorder, textAlignVertical: 'top' }}
                        />
                      )}
                    </View>
                    
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                      <Pressable onPress={checkPractice} style={{ backgroundColor: Brand.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <SymbolView name="play.fill" size={16} tintColor="white" />
                        <Text style={{ color: 'white', fontFamily: getFontFamily('sansBold'), fontSize: 15 * fontSizeMultiplier }}>{lessonContent.practice[0].type === 'code' ? 'Запустить код' : 'Отправить ответ'}</Text>
                      </Pressable>
                      {practiceStatus === 'success' && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <SymbolView name="checkmark.circle.fill" size={18} tintColor="#4caf50" />
                          <Text style={{ color: '#4caf50', fontFamily: getFontFamily('sansBold'), fontSize: 15 * fontSizeMultiplier }}>Верно! +50 XP</Text>
                        </View>
                      )}
                      {practiceStatus === 'error' && (
                        <Text style={{ color: '#f44336', fontFamily: getFontFamily('sansMedium'), fontSize: 14 * fontSizeMultiplier, flex: 1 }}>Ошибка. Подсказка: {lessonContent.practice[0].hint}</Text>
                      )}
                    </View>
                  </View>
                ) : (
                  <Text style={{ color: colors.textSecondary, fontFamily: getFontFamily('sansMedium'), fontSize: 16 * fontSizeMultiplier }}>В этом уроке нет практических заданий.</Text>
                )}
              </View>
            )}

            {activeTab === 'quiz' && (
              <View>
                {lessonContent.quiz && lessonContent.quiz.length > 0 ? (
                  quizSubmitted ? (
                    <View>
                      {adaptiveLoading ? (
                        <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                          <SymbolView name="arrow.triangle.2.circlepath" size={40} tintColor={Brand.primary} />
                          <Text style={{ color: colors.text, fontFamily: getFontFamily('headExtraBold'), fontSize: 18 * fontSizeMultiplier, marginTop: 16, marginBottom: 8 }}>AI анализирует ответы...</Text>
                          <Text style={{ color: colors.textSecondary, fontFamily: getFontFamily('sansMedium'), fontSize: 15 * fontSizeMultiplier }}>Подбираем индивидуальные рекомендации</Text>
                        </View>
                      ) : (
                        <View style={{ backgroundColor: Brand.primaryFaded, padding: 24, borderRadius: 16, borderWidth: 1, borderColor: Brand.primary }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                            <SymbolView name="brain.head.profile" size={28} tintColor={Brand.primary} />
                            <Text style={{ fontSize: 20 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: '#0056b3' }}>Adaptive Learning AI</Text>
                          </View>
                          <Text style={{ fontSize: 16 * fontSizeMultiplier, lineHeight: 24, fontFamily: getFontFamily('sansMedium'), color: colors.text, marginBottom: 24 }}>
                            Вы отлично справились с основами! Я заметил, что вопросы дались вам легко.
                            В следующем уроке я немного усложню практику, чтобы вам было интереснее.
                          </Text>
                          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
                            <View style={{ backgroundColor: 'white', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}><Text style={{ fontFamily: getFontFamily('sansBold'), fontSize: 13 * fontSizeMultiplier, color: colors.text }}>+100 XP</Text></View>
                            <View style={{ backgroundColor: 'white', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}><Text style={{ fontFamily: getFontFamily('sansBold'), fontSize: 13 * fontSizeMultiplier, color: colors.text }}>Сложность: Повышена 📈</Text></View>
                          </View>
                          {nextLesson && (
                            <Pressable onPress={() => { setCurrentLessonId(nextLesson.id); setActiveTab('theory'); }} style={{ backgroundColor: Brand.primary, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                              <Text style={{ color: 'white', fontFamily: getFontFamily('sansBold'), fontSize: 16 * fontSizeMultiplier }}>Продолжить обучение</Text>
                              <SymbolView name="arrow.right" size={18} tintColor="white" />
                            </Pressable>
                          )}
                        </View>
                      )}
                    </View>
                  ) : (
                    <View style={{ gap: 32 }}>
                      {lessonContent.quiz.map((q: any, qIdx: number) => (
                        <View key={qIdx}>
                          <Text style={{ fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), color: colors.text, marginBottom: 16 }}>{qIdx + 1}. {q.question}</Text>
                          <View style={{ gap: 10 }}>
                            {q.options.map((opt: string, oIdx: number) => {
                              const isSelected = quizAnswers[qIdx] === oIdx;
                              return (
                                <Pressable
                                  key={oIdx}
                                  onPress={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }))}
                                  style={{ padding: 16, borderRadius: 12, borderWidth: 1, borderColor: isSelected ? Brand.primary : colors.cardBorder, backgroundColor: isSelected ? Brand.primaryFaded : colors.backgroundElement }}
                                >
                                  <Text style={{ fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium'), color: colors.text }}>{opt}</Text>
                                </Pressable>
                              );
                            })}
                          </View>
                        </View>
                      ))}
                      <Pressable 
                        onPress={submitQuiz}
                        disabled={Object.keys(quizAnswers).length !== lessonContent.quiz.length}
                        style={{ backgroundColor: Brand.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center', opacity: Object.keys(quizAnswers).length === lessonContent.quiz.length ? 1 : 0.5, marginTop: 16 }}
                      >
                        <Text style={{ color: 'white', fontFamily: getFontFamily('headExtraBold'), fontSize: 16 * fontSizeMultiplier }}>Завершить тест</Text>
                      </Pressable>
                    </View>
                  )
                ) : (
                  <Text style={{ color: colors.textSecondary, fontFamily: getFontFamily('sansMedium'), fontSize: 16 * fontSizeMultiplier }}>Для этого урока нет теста.</Text>
                )}
              </View>
            )}
          </View>
        </View>

        {/* AI Modal */}
        <Modal visible={isExplained} transparent animationType="fade">
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
            <View style={{ backgroundColor: colors.card, width: '100%', maxWidth: 500, borderRadius: 24, overflow: 'hidden' }}>
              <LinearGradient colors={Brand.gradient} style={{ padding: 20, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <SymbolView name="sparkles" size={24} tintColor="white" />
                <Text style={{ color: 'white', fontFamily: getFontFamily('headExtraBold'), fontSize: 20 * fontSizeMultiplier, flex: 1 }}>Объяснение ИИ</Text>
                <Pressable onPress={() => setIsExplained(false)} style={{ backgroundColor: 'rgba(255,255,255,0.2)', width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
                  <SymbolView name="xmark" size={16} tintColor="white" />
                </Pressable>
              </LinearGradient>
              <ScrollView style={{ maxHeight: 400, padding: 24 }}>
                <Text style={{ fontSize: 16 * fontSizeMultiplier, lineHeight: 26, fontFamily: getFontFamily('sansMedium'), color: colors.text }}>
                  {explainedText}
                </Text>
              </ScrollView>
              <View style={{ padding: 20, borderTopWidth: 1, borderTopColor: colors.cardBorder, backgroundColor: colors.backgroundElement, alignItems: 'flex-end' }}>
                <Pressable onPress={() => setIsExplained(false)} style={{ backgroundColor: Brand.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 }}>
                  <Text style={{ color: 'white', fontFamily: getFontFamily('sansBold'), fontSize: 15 * fontSizeMultiplier }}>Понятно, спасибо</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* Level Up Modal */}
        <Modal visible={showLevelUp} transparent animationType="fade">
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
            <LinearGradient colors={['#007AFF', '#5856D6']} style={{ width: '100%', maxWidth: 400, borderRadius: 24, padding: 40, alignItems: 'center' }}>
              <SymbolView name="trophy.fill" size={64} tintColor="white" style={{ marginBottom: 16 }} />
              <Text style={{ fontSize: 32 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: 'white', marginBottom: 8, textAlign: 'center' }}>Уровень повышен!</Text>
              <Text style={{ fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium'), color: 'rgba(255,255,255,0.9)', textAlign: 'center' }}>Вы достигли уровня {gamification.level} 🎉</Text>
            </LinearGradient>
          </View>
        </Modal>

        {/* Sidebar equivalent: Course Structure */}
        <Text style={{ fontSize: 24 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: colors.text, marginBottom: 20 }}>Структура курса</Text>
        <View style={{ gap: 16 }}>
          {modules.map((m: any, i: number) => (
            <View key={m.id} style={{ borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: colors.cardBorder, backgroundColor: colors.card }}>
              <View style={{ backgroundColor: Brand.primaryFaded, padding: 16 }}>
                <Text style={{ fontFamily: getFontFamily('sansBold'), fontSize: 16 * fontSizeMultiplier, color: '#0056b3' }}>{m.title}</Text>
              </View>
              <View>
                {m.lessons.map((l: any, j: number) => {
                  const isCurrent = l.id === currentLessonId;
                  const isCompleted = gamification.isLessonCompleted(course.id, l.id);
                  return (
                    <Pressable
                      key={l.id}
                      onPress={() => { setCurrentLessonId(l.id); setLessonJustCompleted(false); speak(`Урок ${j + 1}: ${l.title}`); }}
                      style={{ padding: 16, borderTopWidth: 1, borderTopColor: colors.cardBorder, flexDirection: 'row', alignItems: 'center', backgroundColor: isCurrent ? colors.backgroundElement : 'transparent', gap: 12 }}
                    >
                      <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: isCurrent ? Brand.primary : isCompleted ? 'rgba(76, 175, 80, 0.2)' : colors.backgroundElement, borderWidth: isCurrent ? 0 : 1, borderColor: isCompleted ? '#4caf50' : colors.cardBorder, justifyContent: 'center', alignItems: 'center' }}>
                        {isCurrent ? <SymbolView name="play.fill" size={10} tintColor="white" /> : isCompleted ? <SymbolView name="checkmark" size={12} tintColor="#4caf50" weight="bold" /> : <Text style={{ color: colors.textSecondary, fontFamily: getFontFamily('sansBold'), fontSize: 12 }}>{j + 1}</Text>}
                      </View>
                      <Text style={{ flex: 1, color: isCurrent ? Brand.primary : colors.text, fontFamily: getFontFamily(isCurrent ? 'sansBold' : 'sansMedium'), fontSize: 15 * fontSizeMultiplier }}>{l.title}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}

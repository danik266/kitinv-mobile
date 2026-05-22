import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { WebView } from 'react-native-webview';

import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { useAuth } from '@/context/AuthContext';

const { width } = Dimensions.get('window');

const QUIZ_QUESTIONS = [
  {
    id: 'hearing',
    question: 'Вам сложно воспринимать звуковую информацию?',
    desc: 'Если да — мы отключим озвучку и добавим субтитры.',
    options: [
      { id: 'yes', label: 'Да, я плохо слышу', icon: 'volume-mute' },
      { id: 'no', label: 'Нет, я слышу хорошо', icon: 'volume-medium' },
    ],
  },
  {
    id: 'vision',
    question: 'Вам сложно читать мелкий текст?',
    desc: 'Мы увеличим шрифт и повысим контрастность.',
    options: [
      { id: 'yes', label: 'Да, мне нужен крупный шрифт', icon: 'eye-off' },
      { id: 'partially', label: 'Немного сложно', icon: 'glasses' },
      { id: 'no', label: 'Нет, всё хорошо', icon: 'eye' },
    ],
  },
  {
    id: 'reading',
    question: 'Вам тяжело читать длинные тексты?',
    desc: 'Мы упростим учебные материалы для вас.',
    options: [
      { id: 'yes', label: 'Да, мне нужны короткие тексты', icon: 'document-text' },
      { id: 'no', label: 'Нет, мне комфортно', icon: 'reader' },
    ],
  },
  {
    id: 'input',
    question: 'Как вам удобнее управлять приложением?',
    desc: 'Мы адаптируем навигацию под ваши потребности.',
    options: [
      { id: 'voice', label: 'Голосом', icon: 'mic' },
      { id: 'touch', label: 'Обычные касания', icon: 'hand-left' },
      { id: 'large', label: 'Крупные кнопки', icon: 'grid' },
    ],
  },
];

export default function OnboardingScreen() {
  const {
    fontSizeMultiplier,
    isScreenReaderEnabled,
    setScreenReaderEnabled,
    setFontSizeMultiplier,
    handlePress,
    speak,
    activeElementId,
    setUserRole,
    getFontFamily,
  } = useAccessibility();

  const [phase, setPhase] = useState<'student_name' | 'volunteer_auth' | 'quiz'>('student_name');
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const recordingRef = useRef<any>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  const hasWelcomed = useRef(false);
  const { signUp } = useAuth();

  const startVoiceInput = async (target: 'name' | 'email') => {
    try {
      const { Audio } = require('expo-av');
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) { speak('Разрешите доступ к микрофону'); return; }
      speak('Говорите...');
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      recordingRef.current = { recording, target };
      setIsRecording(true);
    } catch (e: any) {
      console.warn('Voice input error:', e);
      speak('Не удалось начать запись');
    }
  };

  const stopVoiceInput = async () => {
    if (!recordingRef.current) return;
    setIsRecording(false);
    try {
      const { recording, target } = recordingRef.current;
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      recordingRef.current = null;
      if (!uri) return;
      speak('Распознаю...');
      // Отправляем на Groq Whisper
      const formData = new FormData();
      formData.append('file', { uri, type: 'audio/m4a', name: 'voice.m4a' } as any);
      formData.append('model', 'whisper-large-v3');
      formData.append('language', 'ru');
      const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;
      const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}` },
        body: formData,
      });
      const data = await res.json();
      const text = (data.text || '').trim();
      if (text) {
        if (target === 'name') setName(text);
        else if (target === 'email') setEmail(text);
        speak(`Вы сказали: ${text}`);
      } else {
        speak('Не удалось распознать. Попробуйте снова.');
      }
    } catch (e) {
      console.warn('Transcription error:', e);
      speak('Ошибка распознавания');
    }
  };

  React.useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
    setScreenReaderEnabled(true);
    setUserRole('student'); 
    const t = setTimeout(() => {
      if (!hasWelcomed.current) {
        hasWelcomed.current = true;
        Speech.speak('Добро пожаловать в SAMGA. Как вас зовут?', {
          language: 'ru-RU',
          rate: 1.0,
        });
      }
    }, 500);
    return () => clearTimeout(t);
  }, []);

  const selectRole = (role: 'student' | 'volunteer') => {
    setUserRole(role);
    if (role === 'volunteer') {
      setPhase('volunteer_auth');
      speak('Введите ваше имя, почту и пароль для регистрации.');
    } else {
      setPhase('student_name');
      speak('Как вас зовут?');
    }
  };

  const submitStudentName = () => {
    if (!name.trim()) { speak('Пожалуйста, введите ваше имя'); return; }
    AsyncStorage.setItem('@samga_user_name', name.trim());
    setPhase('quiz');
    speak(QUIZ_QUESTIONS[0].question + '. ' + QUIZ_QUESTIONS[0].desc);
  };

  const submitVolunteerAuth = async () => {
    if (!name.trim()) { speak('Введите имя'); return; }
    if (!email.trim() || !email.includes('@')) { speak('Введите корректную почту'); return; }
    if (password.length < 4) { speak('Пароль должен быть минимум 4 символа'); return; }
    setIsSubmitting(true);
    try {
      await AsyncStorage.setItem('@samga_user_name', name.trim());
      const { error } = await signUp(email.trim(), password, name.trim());
      if (error) {
        console.warn('Signup API error:', error.message);
      }
      speak('Отлично! Добро пожаловать, ' + name.trim() + '! Спасибо, что помогаете!');
      await completeOnboarding();
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось зарегистрироваться.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const answerQuiz = (questionId: string, answerId: string) => {
    const newAnswers = { ...answers, [questionId]: answerId };
    setAnswers(newAnswers);

    if (questionId === 'hearing' && answerId === 'yes') {
      setScreenReaderEnabled(false);
    }
    if (questionId === 'vision' && answerId === 'yes') {
      setFontSizeMultiplier(1.5);
    } else if (questionId === 'vision' && answerId === 'partially') {
      setFontSizeMultiplier(1.25);
    }

    if (quizStep < QUIZ_QUESTIONS.length - 1) {
      const next = quizStep + 1;
      setQuizStep(next);
      speak(QUIZ_QUESTIONS[next].question);
    } else {
      speak('Готово! Ваш профиль настроен. Добро пожаловать, ' + name + '!');
      completeOnboarding();
    }
  };

  const completeOnboarding = async () => {
    await AsyncStorage.setItem('@samga_onboarding_complete', 'true');
    speak('Настройка завершена. Перехожу на главный экран.');
    router.replace('/(tabs)');
  };


  // ── STUDENT NAME ──
  if (phase === 'student_name') {
    return (
      <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <LinearGradient colors={['#FF6B6B', '#EE5A24']} style={StyleSheet.absoluteFill} />
        <View style={s.decorCircle1} />
        <ScrollView contentContainerStyle={[s.authContent, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 }]}>
          <View style={s.authIcon}><Ionicons name="person-circle" size={56} color="#FFF" /></View>
          <Text style={[s.authTitle, { fontSize: 28 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>Как вас зовут?</Text>
          <Text style={[s.authDesc, { fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>Это имя будут видеть волонтёры</Text>
          <View style={s.inputCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TextInput
                style={[s.authInput, { fontSize: 18 * fontSizeMultiplier, flex: 1 }]}
                placeholder="Ваше имя"
                placeholderTextColor="#999"
                value={name}
                onChangeText={setName}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={submitStudentName}
                onFocus={() => speak('Введите ваше имя или нажмите кнопку микрофона')}
              />
              <Pressable
                style={[s.micBtn, isRecording && s.micBtnActive]}
                onPressIn={() => startVoiceInput('name')}
                onPressOut={stopVoiceInput}
              >
                <Ionicons name={isRecording ? 'mic' : 'mic-outline'} size={22} color={isRecording ? '#FFF' : '#EE5A24'} />
              </Pressable>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20, gap: 8 }}>
            <Ionicons name="mic-circle" size={20} color="rgba(255,255,255,0.7)" />
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }}>
              Зажмите микрофон и скажите своё имя
            </Text>
          </View>
          <Pressable
            style={({ pressed }) => [s.authBtn, pressed && { opacity: 0.9 }]}
            onPress={() => handlePress('submit-name', submitStudentName, 'Кнопка Продолжить. Нажмите ещё раз.')}
          >
            <LinearGradient colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']} style={s.authBtnGrad}>
              <Text style={[s.authBtnText, { fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>Продолжить</Text>
              <Ionicons name="arrow-forward" size={18} color="#EE5A24" />
            </LinearGradient>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ── VOLUNTEER AUTH ──
  if (phase === 'volunteer_auth') {
    return (
      <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <LinearGradient colors={['#26de81', '#20bf6b']} style={StyleSheet.absoluteFill} />
        <View style={s.decorCircle1} />
        <ScrollView contentContainerStyle={[s.authContent, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}>
          <Text style={[s.authTitle, { fontSize: 28 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>Регистрация{'\n'}волонтёра</Text>
          <Text style={[s.authDesc, { fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>Заполните данные для входа</Text>
          <View style={s.inputCard}>
            <TextInput style={[s.authInput, { fontSize: 16 * fontSizeMultiplier }]} placeholder="Имя и фамилия" placeholderTextColor="#999" value={name} onChangeText={setName} returnKeyType="next" onFocus={() => speak('Поле: имя и фамилия')} />
            <View style={s.inputDivider} />
            <TextInput style={[s.authInput, { fontSize: 16 * fontSizeMultiplier }]} placeholder="Email" placeholderTextColor="#999" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" returnKeyType="next" onFocus={() => speak('Поле: электронная почта')} />
            <View style={s.inputDivider} />
            <TextInput style={[s.authInput, { fontSize: 16 * fontSizeMultiplier }]} placeholder="Пароль" placeholderTextColor="#999" value={password} onChangeText={setPassword} secureTextEntry returnKeyType="done" onSubmitEditing={submitVolunteerAuth} onFocus={() => speak('Поле: пароль')} />
          </View>
          <Pressable
            style={({ pressed }) => [s.authBtn, pressed && { opacity: 0.9 }, isSubmitting && { opacity: 0.7 }]}
            onPress={() => handlePress('submit-vol', submitVolunteerAuth, 'Кнопка Зарегистрироваться. Нажмите ещё раз.')}
            disabled={isSubmitting}
          >
            <LinearGradient colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']} style={s.authBtnGrad}>
              {isSubmitting ? (
                <ActivityIndicator color="#20bf6b" />
              ) : (
                <>
                  <Text style={[s.authBtnText, { fontSize: 17 * fontSizeMultiplier, color: '#20bf6b' }]}>Зарегистрироваться</Text>
                  <Ionicons name="arrow-forward" size={18} color="#20bf6b" />
                </>
              )}
            </LinearGradient>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ── QUIZ ──
  const q = QUIZ_QUESTIONS[quizStep];
  const progress = ((quizStep + 1) / QUIZ_QUESTIONS.length) * 100;

  return (
    <Animated.View style={[s.container, { opacity: fadeAnim }]}>
      <LinearGradient colors={['#2182FC', '#0061D9']} style={StyleSheet.absoluteFill} />
      <View style={s.decorCircle1} />
      <View style={[s.quizWrap, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 30 }]}>
        <View style={s.progressRow}>
          <Text style={[s.progressText, { fontFamily: getFontFamily('sansBold') }]}>Вопрос {quizStep + 1} из {QUIZ_QUESTIONS.length}</Text>
          <View style={s.progressBar}><View style={[s.progressFill, { width: `${progress}%` }]} /></View>
        </View>
        <View style={s.questionBox}>
          <Text style={[s.questionText, { fontSize: 26 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>{q.question}</Text>
          <Text style={[s.questionDesc, { fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>{q.desc}</Text>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={s.optionsWrap} showsVerticalScrollIndicator={false}>
          {q.options.map((opt) => (
            <Pressable
              key={opt.id}
              style={({ pressed }) => [s.optionCard, pressed && s.optionCardPressed, answers[q.id] === opt.id && s.optionCardSelected]}
              onPress={() => handlePress(`quiz-${q.id}-${opt.id}`, () => answerQuiz(q.id, opt.id), opt.label)}
            >
              <View style={[s.optionIcon, answers[q.id] === opt.id && { backgroundColor: Brand.primary }]}>
                <Ionicons name={opt.icon as any} size={24} color={answers[q.id] === opt.id ? '#FFF' : Brand.primary} />
              </View>
              <Text style={[s.optionText, { fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansSemiBold') }]}>{opt.label}</Text>
              <Ionicons name="chevron-forward" size={16} color="#CCC" />
            </Pressable>
          ))}
        </ScrollView>
        <Pressable style={s.skipBtn} onPress={() => answerQuiz(q.id, 'skip')}>
          <Text style={[s.skipText, { fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>Пропустить</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  decorCircle1: { position: 'absolute', width: 400, height: 400, borderRadius: 200, backgroundColor: 'rgba(255,255,255,0.05)', top: -100, right: -100 },
  decorCircle2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.05)', bottom: 200, left: -50 },

  // Role
  roleContent: { alignItems: 'center', paddingHorizontal: 24 },
  roleHeader: { alignItems: 'center', marginBottom: 40 },
  logoCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  roleTitle: { fontSize: 32, color: '#FFF', textAlign: 'center', lineHeight: 40 },
  roleSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginTop: 12 },
  roleCards: { width: '100%', gap: 16, marginBottom: 40 },
  roleCard: { borderRadius: 24, overflow: 'hidden', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16 }, android: { elevation: 8 } }) },
  roleCardPressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  roleCardGrad: { padding: 28, minHeight: 150 },
  roleCardIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  roleCardTitle: { fontSize: 20, color: '#FFF', marginBottom: 6 },
  roleCardDesc: { fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 20 },
  roleCardArrow: { position: 'absolute', bottom: 24, right: 24 },

  // Access bar
  accessBar: { width: '100%', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 20, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  accBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 12 },
  accBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  fontRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: 3 },
  fontBtn: { width: 36, height: 32, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  fontBtnActive: { backgroundColor: '#FFF' },
  fontBtnText: { color: 'rgba(255,255,255,0.7)', fontWeight: '800' },
  fontBtnTextActive: { color: Brand.primary },

  // Auth forms
  authContent: { alignItems: 'center', paddingHorizontal: 24 },
  authIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  authTitle: { fontSize: 28, color: '#FFF', textAlign: 'center', lineHeight: 36, marginBottom: 8 },
  authDesc: { fontSize: 15, color: 'rgba(255,255,255,0.75)', textAlign: 'center', marginBottom: 32 },
  inputCard: { width: '100%', backgroundColor: '#FFF', borderRadius: 20, overflow: 'hidden', marginBottom: 24, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16 }, android: { elevation: 6 } }) },
  authInput: { paddingHorizontal: 20, paddingVertical: 18, fontSize: 17, color: '#1A1A1A' },
  micBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  micBtnActive: { backgroundColor: '#EE5A24' },
  inputDivider: { height: 1, backgroundColor: '#F0F0F0', marginHorizontal: 20 },
  authBtn: { width: '100%', borderRadius: 18, overflow: 'hidden' },
  authBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 18 },
  authBtnText: { fontSize: 17, color: '#EE5A24' },

  // Quiz
  quizWrap: { flex: 1, paddingHorizontal: 24 },
  progressRow: { marginBottom: 32 },
  progressText: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 8, textAlign: 'center' },
  progressBar: { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#FFF', borderRadius: 3 },
  questionBox: { marginBottom: 32 },
  questionText: { fontSize: 26, color: '#FFF', textAlign: 'center', lineHeight: 34 },
  questionDesc: { fontSize: 15, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 12 },
  optionsWrap: { gap: 12, paddingBottom: 20 },
  optionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 20, padding: 18, gap: 14, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12 }, android: { elevation: 3 } }) },
  optionCardPressed: { transform: [{ scale: 0.97 }] },
  optionCardSelected: { borderWidth: 2, borderColor: Brand.primary },
  optionIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: 'rgba(33,130,252,0.1)', justifyContent: 'center', alignItems: 'center' },
  optionText: { flex: 1, fontSize: 17, color: '#1A1A1A' },
  skipBtn: { alignSelf: 'center', paddingVertical: 14, paddingHorizontal: 24 },
  skipText: { color: 'rgba(255,255,255,0.6)' },
});

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from '@/components/ui/SymbolView';
import { Brand } from '@/constants/theme';
import {
  phraseCategories,
  PhraseCategory,
  TranslationLanguage,
  TranslationPhrase,
} from '@/data/translationPhrases';
import { useAccessibility } from '@/context/AccessibilityContext';
import { SpeechInputService, SpeechInputStatus } from '@/lib/speechInputService';
import {
  filterPhrases,
  getLanguageLabel,
  resolveVisualTranslation,
  VisualTranslation,
} from '@/lib/translationResolver';
import { VisualTranslationCard } from '@/components/translation/VisualTranslationCard';

type AssistantState =
  | 'idle'
  | 'listening'
  | 'recognized'
  | 'phrase-selected'
  | 'visual-playing'
  | 'error'
  | 'unavailable'
  | 'offline-quick-mode';

interface TranslationAssistantProps {
  onOpenGestureCamera: () => void;
  onOpenTextGesture: () => void;
  onOpenReference: () => void;
}

const placeholder = 'Нажмите на микрофон или выберите готовую фразу';

export function TranslationAssistant({
  onOpenGestureCamera,
  onOpenTextGesture,
  onOpenReference,
}: TranslationAssistantProps) {
  const insets = useSafeAreaInsets();
  const {
    fontSizeMultiplier,
    getFontFamily,
    handlePress,
    activeElementId,
    speak,
    isScreenReaderEnabled,
  } = useAccessibility();

  const [language, setLanguage] = useState<TranslationLanguage>('ru');
  const [assistantState, setAssistantState] = useState<AssistantState>('offline-quick-mode');
  const [speechStatus, setSpeechStatus] = useState<SpeechInputStatus>('available');
  const [recognizedText, setRecognizedText] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<PhraseCategory | 'Все'>('Все');
  const [visual, setVisual] = useState<VisualTranslation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const playTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const phrases = useMemo(
    () => filterPhrases(language, search, category),
    [language, search, category],
  );

  const statusText = getStatusText(assistantState, speechStatus, language);

  const applyText = (text: string, nextState: AssistantState) => {
    const nextVisual = resolveVisualTranslation(language, text);
    setRecognizedText(text);
    setVisual(nextVisual);
    setAssistantState(nextState);
    playVisual(nextState);

    if (isScreenReaderEnabled) {
      speak(text);
    }
  };

  const selectLanguage = (nextLanguage: TranslationLanguage) => {
    setLanguage(nextLanguage);
    setSearch('');
    setCategory('Все');
    setAssistantState('offline-quick-mode');

    if (recognizedText.trim()) {
      const nextVisual = resolveVisualTranslation(nextLanguage, recognizedText);
      setVisual(nextVisual);
    }
  };

  const startListening = async () => {
    setAssistantState('listening');
    setSpeechStatus('available');

    const permission = await SpeechInputService.requestPermission();
    setSpeechStatus(permission);

    if (permission !== 'available') {
      setAssistantState(permission === 'unavailable' ? 'unavailable' : 'error');
      return;
    }

    try {
      const result = await SpeechInputService.listenDemo(language);
      if (!result.text.trim()) {
        setAssistantState('error');
        return;
      }
      applyText(result.text, 'recognized');
    } catch {
      setAssistantState('error');
      Alert.alert('Голосовой ввод', 'Демо-распознавание временно недоступно.');
    }
  };

  const selectPhrase = (phrase: TranslationPhrase) => {
    applyText(phrase.text, 'phrase-selected');
  };

  const clearPhrase = () => {
    if (playTimer.current) {
      clearTimeout(playTimer.current);
      playTimer.current = null;
    }
    setRecognizedText('');
    setVisual(null);
    setIsPlaying(false);
    setAssistantState('offline-quick-mode');
  };

  const playVisual = (returnState: AssistantState = recognizedText ? 'recognized' : 'offline-quick-mode') => {
    if (playTimer.current) {
      clearTimeout(playTimer.current);
    }

    setReplayKey((value) => value + 1);
    setIsPlaying(true);
    setAssistantState('visual-playing');

    playTimer.current = setTimeout(() => {
      setIsPlaying(false);
      setAssistantState((current) => (current === 'visual-playing' ? returnState : current));
      playTimer.current = null;
    }, 1400);
  };

  useEffect(() => () => {
    if (playTimer.current) {
      clearTimeout(playTimer.current);
    }
  }, []);

  const copyText = async () => {
    if (!recognizedText.trim()) {
      return;
    }

    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(recognizedText);
      Alert.alert('Текст', 'Скопировано.');
      return;
    }

    Alert.alert('Текст', 'Копирование доступно в веб-версии. Текст можно выделить в панели.');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.eyebrow, { fontFamily: getFontFamily('sansBold') }]}>
              Виртуальный ассистент
            </Text>
            <Text style={[styles.title, { fontSize: 28 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
              Перевод
            </Text>
          </View>

          <View style={styles.languageSwitch} accessibilityRole="tablist">
            {(['ru', 'kz'] as TranslationLanguage[]).map((item) => {
              const selected = item === language;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Язык ${getLanguageLabel(item)}`}
                  onPress={() => selectLanguage(item)}
                  style={[styles.languageButton, selected && styles.languageButtonActive]}
                >
                  <Text style={[styles.languageText, selected && styles.languageTextActive]}>
                    {item.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.statusRow} accessibilityRole="text">
          <View style={[styles.statusDot, assistantState === 'listening' && styles.statusDotLive]} />
          <Text style={[styles.statusText, { fontSize: 13 * fontSizeMultiplier }]}>{statusText}</Text>
        </View>

        <VisualTranslationCard
          visual={visual}
          isPlaying={isPlaying}
          replayKey={replayKey}
          fontScale={fontSizeMultiplier}
        />

        <View style={styles.textPanel} accessibilityRole="summary" accessibilityLabel="Распознанный или выбранный текст">
          <Text style={[styles.panelLabel, { fontSize: 13 * fontSizeMultiplier }]}>Текст</Text>
          <Text style={[
            recognizedText ? styles.recognizedText : styles.placeholderText,
            { fontSize: (recognizedText ? 21 : 17) * fontSizeMultiplier, lineHeight: (recognizedText ? 29 : 24) * fontSizeMultiplier },
          ]}>
            {recognizedText || placeholder}
          </Text>
        </View>

        <View style={styles.controlRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Начать голосовой ввод"
            onPress={startListening}
            style={[styles.micButton, assistantState === 'listening' && styles.micButtonActive]}
          >
            <SymbolView name={assistantState === 'listening' ? 'waveform' : 'mic.fill'} size={32} tintColor="#FFFFFF" />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Повторить визуальный перевод"
            onPress={visual ? () => playVisual(assistantState === 'phrase-selected' ? 'phrase-selected' : 'recognized') : undefined}
            style={[styles.actionButton, !visual && styles.actionButtonDisabled]}
          >
            <SymbolView name="play.fill" size={20} tintColor={visual ? Brand.primary : '#9AA8B8'} />
            <Text style={[styles.actionText, !visual && styles.actionTextDisabled]}>Повтор</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Очистить текущую фразу"
            onPress={clearPhrase}
            style={styles.actionButton}
          >
            <SymbolView name="trash.fill" size={20} tintColor={Brand.primary} />
            <Text style={styles.actionText}>Очистить</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Скопировать текст"
            onPress={copyText}
            style={[styles.actionButton, !recognizedText && styles.actionButtonDisabled]}
          >
            <SymbolView name="doc.on.doc.fill" size={20} tintColor={recognizedText ? Brand.primary : '#9AA8B8'} />
            <Text style={[styles.actionText, !recognizedText && styles.actionTextDisabled]}>Копия</Text>
          </Pressable>
        </View>

        <View style={styles.legacyTools}>
          <Text style={styles.legacyTitle}>Дополнительные инструменты</Text>
          <View style={styles.legacyRow}>
            <Pressable
              style={[styles.legacyButton, activeElementId === 'tr-cam' && styles.focused]}
              onPress={() => handlePress('tr-cam', onOpenGestureCamera, 'Жесты в текст. Покажите жест перед камерой')}
            >
              <SymbolView name="hand.raised.fill" size={24} tintColor={Brand.primary} />
              <Text style={styles.legacyText}>Жесты в текст</Text>
            </Pressable>
            <Pressable
              style={[styles.legacyButton, activeElementId === 'tr-text' && styles.focused]}
              onPress={() => handlePress('tr-text', onOpenTextGesture, 'Текст в жесты. Введите текст или голосовое')}
            >
              <SymbolView name="keyboard.fill" size={24} tintColor={Brand.primary} />
              <Text style={styles.legacyText}>Текст в жесты</Text>
            </Pressable>
            <Pressable
              style={[styles.legacyButton, activeElementId === 'tr-ref' && styles.focused]}
              onPress={() => handlePress('tr-ref', onOpenReference, 'Справочник. Алфавит жестов от А до Я')}
            >
              <SymbolView name="book.fill" size={24} tintColor={Brand.primary} />
              <Text style={styles.legacyText}>Справочник</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.searchPanel}>
          <View style={styles.searchRow}>
            <SymbolView name="magnifyingglass" size={18} tintColor="#66788A" />
            <TextInput
              accessibilityLabel="Поиск готовой фразы"
              value={search}
              onChangeText={setSearch}
              placeholder="Поиск фразы"
              placeholderTextColor="#7B8794"
              style={[styles.searchInput, { fontSize: 15 * fontSizeMultiplier }]}
            />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
            {(['Все', ...phraseCategories] as Array<PhraseCategory | 'Все'>).map((item) => {
              const selected = item === category;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setCategory(item)}
                  style={[styles.categoryChip, selected && styles.categoryChipActive]}
                >
                  <Text style={[styles.categoryText, selected && styles.categoryTextActive]}>{item}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.phraseList}>
          {phrases.map((phrase) => (
            <Pressable
              key={phrase.id}
              accessibilityRole="button"
              accessibilityLabel={`Готовая фраза. ${phrase.text}`}
              onPress={() => selectPhrase(phrase)}
              style={styles.phraseCard}
            >
              <View style={styles.phraseMeta}>
                <Text style={styles.phraseCategory}>{phrase.category}</Text>
                {phrase.gestureKey ? (
                  <View style={styles.gesturePill}>
                    <Text style={styles.gesturePillText}>gesture</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.phraseText, { fontSize: 15 * fontSizeMultiplier, lineHeight: 21 * fontSizeMultiplier }]}>
                {phrase.text}
              </Text>
            </Pressable>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function getStatusText(
  state: AssistantState,
  speechStatus: SpeechInputStatus,
  language: TranslationLanguage,
) {
  if (state === 'listening') {
    return `Слушаю демо-ввод, язык: ${getLanguageLabel(language)}`;
  }
  if (state === 'visual-playing') {
    return 'Показываю визуальный перевод';
  }
  if (state === 'recognized') {
    return 'Фраза распознана в демо-режиме';
  }
  if (state === 'phrase-selected') {
    return 'Фраза выбрана из офлайн-библиотеки';
  }
  if (state === 'unavailable' || speechStatus === 'unavailable') {
    return 'Микрофон недоступен. Быстрые фразы работают офлайн';
  }
  if (state === 'error' || speechStatus === 'permission-denied') {
    return 'Голосовой ввод недоступен. Используйте готовые фразы';
  }
  return 'Офлайн-режим быстрых фраз включен';
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F8FC',
  },
  content: {
    padding: 16,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 4,
  },
  eyebrow: {
    color: Brand.primary,
    fontSize: 13,
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    color: '#051429',
    marginTop: 2,
  },
  languageSwitch: {
    flexDirection: 'row',
    backgroundColor: '#E5EEF8',
    borderRadius: 16,
    padding: 4,
  },
  languageButton: {
    minWidth: 52,
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  languageButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0A2A5C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  languageText: {
    color: '#526477',
    fontSize: 14,
    fontWeight: '900',
  },
  languageTextActive: {
    color: Brand.primary,
  },
  statusRow: {
    minHeight: 42,
    borderRadius: 14,
    backgroundColor: '#EAF3FF',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#34C759',
  },
  statusDotLive: {
    backgroundColor: '#FF3B30',
  },
  statusText: {
    flex: 1,
    color: '#29435F',
    fontWeight: '800',
  },
  textPanel: {
    backgroundColor: '#051429',
    borderRadius: 20,
    padding: 18,
    minHeight: 142,
    justifyContent: 'center',
  },
  panelLabel: {
    color: 'rgba(255,255,255,0.64)',
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  recognizedText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  placeholderText: {
    color: 'rgba(255,255,255,0.72)',
    fontWeight: '800',
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  micButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Brand.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
  },
  micButtonActive: {
    backgroundColor: '#FF3B30',
  },
  actionButton: {
    flex: 1,
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(33,130,252,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  actionButtonDisabled: {
    backgroundColor: '#EEF2F6',
  },
  actionText: {
    color: Brand.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  actionTextDisabled: {
    color: '#7B8794',
  },
  searchPanel: {
    gap: 10,
  },
  searchRow: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(33,130,252,0.12)',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#051429',
    fontWeight: '800',
  },
  categoryRow: {
    gap: 8,
    paddingRight: 16,
  },
  categoryChip: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(33,130,252,0.12)',
  },
  categoryChipActive: {
    backgroundColor: Brand.primary,
    borderColor: Brand.primary,
  },
  categoryText: {
    color: '#41556B',
    fontSize: 13,
    fontWeight: '900',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  phraseList: {
    gap: 10,
  },
  phraseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(33,130,252,0.12)',
  },
  phraseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
  },
  phraseCategory: {
    color: Brand.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  gesturePill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#E9F6EF',
  },
  gesturePillText: {
    color: '#118447',
    fontSize: 10,
    fontWeight: '900',
  },
  phraseText: {
    color: '#051429',
    fontWeight: '800',
  },
  legacyTools: {
    marginTop: 4,
    gap: 10,
  },
  legacyTitle: {
    color: '#53687D',
    fontSize: 13,
    fontWeight: '900',
  },
  legacyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  legacyButton: {
    flex: 1,
    minHeight: 86,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(33,130,252,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 6,
  },
  legacyText: {
    color: '#051429',
    fontSize: 11,
    fontWeight: '900',
    textAlign: 'center',
  },
  focused: {
    borderWidth: 3,
    borderColor: '#FFD700',
  },
});

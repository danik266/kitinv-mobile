import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from '@/components/ui/SymbolView';
import { useTranslation } from 'react-i18next';

import { LanguageControl } from '@/components/production/LanguageControl';
import { TranslationResultCard } from '@/components/production/TranslationResultCard';
import {
  phraseRepository,
  speechRecognitionService,
  translationService,
} from '@/services/productionServices';
import { AppLanguage, PhraseRecord, SpeechRecognitionState, VisualTranslationResult } from '@/types/production';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function SpeechScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const language = (i18n.language === 'kz' ? 'kz' : 'ru') as AppLanguage;
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const [state, setState] = useState<SpeechRecognitionState>('idle');
  const [recognizedText, setRecognizedText] = useState('');
  const [match, setMatch] = useState<PhraseRecord | null>(null);
  const [visual, setVisual] = useState<VisualTranslationResult | null>(null);
  const [fullscreenVisible, setFullscreenVisible] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const recordingRef = useRef(false);
  const startingRef = useRef(false);
  const pendingStopRef = useRef(false);
  const wave = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (state !== 'listening') {
      wave.stopAnimation();
      wave.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.timing(wave, {
        toValue: 1,
        duration: 1250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [state, wave]);

  const start = async () => {
    if (startingRef.current || recordingRef.current || state === 'processing') {
      return;
    }

    startingRef.current = true;
    pendingStopRef.current = false;
    setState('listening');
    setRecognizedText('');
    setMatch(null);
    setVisual(null);
    setFullscreenVisible(false);

    try {
      await speechRecognitionService.start(language);
      recordingRef.current = true;
      if (pendingStopRef.current) {
        stop();
      }
    } catch {
      recordingRef.current = false;
      setState('error');
    } finally {
      startingRef.current = false;
    }
  };

  const stop = async () => {
    if (startingRef.current && !recordingRef.current) {
      pendingStopRef.current = true;
      return;
    }

    if (!recordingRef.current || state === 'processing') {
      return;
    }

    recordingRef.current = false;
    pendingStopRef.current = false;
    setState('processing');

    try {
      const result = await speechRecognitionService.stop(language);
      const found = await phraseRepository.findMatch(language, result.text);
      const translation = await translationService.translateText(language, result.text);
      setRecognizedText(result.text);
      setMatch(found);
      setVisual(translation);
      setReplayKey((value) => value + 1);
      setState('idle');
    } catch {
      setState('error');
    }
  };

  const leftWaveStyle = {
    opacity: wave.interpolate({ inputRange: [0, 0.72, 1], outputRange: [0.48, 0.16, 0] }),
    transform: [
      { translateX: wave.interpolate({ inputRange: [0, 1], outputRange: [-8, -92] }) },
      { scaleX: wave.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1.7] }) },
      { scaleY: wave.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1.05] }) },
    ],
  };

  const rightWaveStyle = {
    opacity: wave.interpolate({ inputRange: [0, 0.72, 1], outputRange: [0.48, 0.16, 0] }),
    transform: [
      { translateX: wave.interpolate({ inputRange: [0, 1], outputRange: [8, 92] }) },
      { scaleX: wave.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1.7] }) },
      { scaleY: wave.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1.05] }) },
    ],
  };

  return (
    <>
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={[styles.header, { borderColor: colors.cardBorder }]}>
          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: colors.text, fontSize: 29 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
              {t('speech.title')}
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary, fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
              {t('speech.subtitle')}
            </Text>
          </View>
          <LanguageControl />
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 166 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.visualWrap}>
            <TranslationResultCard result={visual} replayKey={replayKey} />
            {visual?.type === 'avatar' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('speech.openFullscreen')}
                onPress={() => setFullscreenVisible(true)}
                style={styles.visualOpenLayer}
              />
            ) : null}
          </View>

          <View style={[styles.textPanel, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.panelLabel, { color: colors.textSecondary, fontFamily: getFontFamily('sansBold') }]}>
              {t('speech.recognized')}
            </Text>
            <Text style={[styles.recognized, { color: colors.text, fontSize: 24 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
              {recognizedText || t('speech.privacy')}
            </Text>
          </View>

          {match ? (
            <Pressable
              onPress={() => router.push({ pathname: '/phrase/[id]', params: { id: match.id } })}
              style={[styles.matchCard, { backgroundColor: Brand.primaryFaded, borderColor: Brand.primary }]}
            >
              <SymbolView name="checkmark.seal.fill" size={28} tintColor={Brand.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.matchTitle, { color: Brand.primary, fontFamily: getFontFamily('sansBold') }]}>{t('speech.matched')}</Text>
                <Text style={[styles.matchText, { color: colors.text, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>{match.text}</Text>
              </View>
            </Pressable>
          ) : null}
        </ScrollView>

        <View style={[styles.recorderDock, { paddingBottom: Math.max(insets.bottom - 6, 2) }]}>
          <View style={styles.waveStage} pointerEvents="none">
            <Animated.View style={[styles.wave, styles.waveLeft, leftWaveStyle]} />
            <Animated.View style={[styles.wave, styles.waveRight, rightWaveStyle]} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={state === 'listening' ? t('speech.releaseToRecognize') : t('speech.holdToTalk')}
            disabled={state === 'processing'}
            onPressIn={start}
            onPressOut={stop}
            style={({ pressed }) => [
              styles.recordButton,
              state === 'listening' && styles.recordButtonLive,
              state === 'processing' && styles.recordButtonDisabled,
              { transform: [{ scale: pressed || state === 'listening' ? 0.96 : 1 }] },
            ]}
          >
            <SymbolView name={state === 'processing' ? 'hourglass' : state === 'listening' ? 'stop.fill' : 'mic.fill'} size={38} tintColor="#FFFFFF" />
          </Pressable>
          <Text style={[styles.holdHint, { color: colors.textSecondary, fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
            {state === 'processing' ? t('speech.stateProcessing') : state === 'listening' ? t('speech.releaseToRecognize') : t('speech.holdToTalk')}
          </Text>
        </View>
      </SafeAreaView>

      <Modal visible={fullscreenVisible} animationType="fade" presentationStyle="fullScreen" onRequestClose={() => setFullscreenVisible(false)}>
        <View style={[styles.fullscreenRoot, { backgroundColor: colors.background }]}>
          <TranslationResultCard result={visual} replayKey={replayKey} variant="fullscreen" />
          <View style={styles.fullscreenTopBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              onPress={() => setFullscreenVisible(false)}
              style={[styles.fullscreenClose, { backgroundColor: colors.card }]}
            >
              <SymbolView name="xmark" size={20} tintColor={colors.text} />
            </Pressable>
            <View style={[styles.fullscreenPill, { backgroundColor: colors.card }]}>
              <Text style={[styles.fullscreenPillText, { color: Brand.primary, fontFamily: getFontFamily('sansBold') }]}>
                {t('speech.title')}
              </Text>
            </View>
          </View>
          <View style={[styles.fullscreenPanel, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text numberOfLines={3} style={[styles.fullscreenText, { color: colors.text, fontSize: 23 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
              {recognizedText || visual?.text || ''}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('phrase.quick')}
              onPress={() => setReplayKey((value) => value + 1)}
              style={[styles.fullscreenReplay, { backgroundColor: Brand.primary }]}
            >
              <SymbolView name="play.fill" size={20} tintColor="#FFFFFF" />
              <Text style={[styles.fullscreenReplayText, { fontFamily: getFontFamily('sansBold') }]}>
                {t('phrase.quick')}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    letterSpacing: 0,
  },
  headerSubtitle: {
    marginTop: 4,
    lineHeight: 22,
  },
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  visualWrap: {
    position: 'relative',
  },
  visualOpenLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 3,
  },
  textPanel: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    minHeight: 128,
    justifyContent: 'center',
  },
  panelLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  recognized: {
    lineHeight: 32,
  },
  matchCard: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    flexDirection: 'row',
    gap: 12,
  },
  matchTitle: {
    fontSize: 13,
    marginBottom: 4,
  },
  matchText: {
    lineHeight: 22,
  },
  recorderDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 116,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 4,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  waveStage: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wave: {
    position: 'absolute',
    width: 84,
    height: 28,
    borderRadius: 14,
    backgroundColor: Brand.primary,
  },
  waveLeft: {
    marginRight: 112,
  },
  waveRight: {
    marginLeft: 112,
  },
  recordButton: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Brand.primary,
    shadowOpacity: 0.34,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  recordButtonLive: {
    backgroundColor: '#FF3B30',
    shadowColor: '#FF3B30',
  },
  recordButtonDisabled: {
    backgroundColor: '#9AA8B8',
    shadowOpacity: 0.16,
  },
  holdHint: {
    marginTop: 6,
    textAlign: 'center',
  },
  fullscreenRoot: {
    flex: 1,
  },
  fullscreenTopBar: {
    position: 'absolute',
    left: Spacing.four,
    right: Spacing.four,
    top: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fullscreenClose: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B4D94',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  fullscreenPill: {
    minHeight: 42,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B4D94',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  fullscreenPillText: {
    fontSize: 13,
    textTransform: 'uppercase',
  },
  fullscreenPanel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: Spacing.four,
    gap: 14,
    shadowColor: '#0B4D94',
    shadowOpacity: 0.16,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: -10 },
    elevation: 12,
  },
  fullscreenText: {
    lineHeight: 31,
  },
  fullscreenReplay: {
    minHeight: 54,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  fullscreenReplayText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
});

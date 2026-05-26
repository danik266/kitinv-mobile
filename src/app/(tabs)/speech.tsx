import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { AccessibleShell, ActionButton } from '@/components/production/AccessibleShell';
import { LanguageControl } from '@/components/production/LanguageControl';
import { TranslationResultCard } from '@/components/production/TranslationResultCard';
import {
  phraseRepository,
  speechRecognitionService,
  statisticsService,
  translationService,
} from '@/services/productionServices';
import { AppLanguage, PhraseRecord, SpeechRecognitionState, VisualTranslationResult } from '@/types/production';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function SpeechScreen() {
  const { t, i18n } = useTranslation();
  const language = (i18n.language === 'kz' ? 'kz' : 'ru') as AppLanguage;
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const [state, setState] = useState<SpeechRecognitionState>('idle');
  const [message, setMessage] = useState(t('speech.stateIdle'));
  const [recognizedText, setRecognizedText] = useState('');
  const [match, setMatch] = useState<PhraseRecord | null>(null);
  const [visual, setVisual] = useState<VisualTranslationResult | null>(null);

  const stateText = useMemo(() => {
    if (state === 'listening') return t('speech.stateListening');
    if (state === 'processing') return t('speech.stateProcessing');
    if (state === 'error') return t('speech.stateError');
    return t('speech.stateIdle');
  }, [state, t]);

  const start = async () => {
    setState('listening');
    setMessage(t('speech.stateListening'));
    setRecognizedText('');
    setMatch(null);
    setVisual(null);
    await statisticsService.incrementSpeechStarted();

    try {
      await speechRecognitionService.start(language);
      setMessage(t('speech.recordingHint'));
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      setState('error');
      setMessage(getSpeechErrorMessage(code));
    }
  };

  const stop = async () => {
    setState('processing');
    setMessage(t('speech.stateProcessing'));

    try {
      const result = await speechRecognitionService.stop(language);
      const found = await phraseRepository.findMatch(language, result.text);
      const translation = await translationService.translateText(language, result.text);
      setRecognizedText(result.text);
      setMatch(found);
      setVisual(translation);
      if (found) {
        await statisticsService.incrementPhraseUsed(found.id);
      }
      setState('idle');
      setMessage(found ? t('speech.matched') : t('speech.noMatch'));
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      setState('error');
      setMessage(getSpeechErrorMessage(code));
    }
  };

  const getSpeechErrorMessage = (code: string) => {
    if (code === 'permission-denied') return t('speech.permissionDenied');
    if (code === 'native-build-required') return t('speech.nativeBuildRequired');
    if (code === 'language-not-supported') return t('speech.languageNotSupported');
    if (code === 'no-speech') return t('speech.emptyTranscription');
    if (code === 'busy') return t('speech.busy');
    if (code === 'not-recording') return t('speech.notRecording');
    if (code && code !== 'unavailable') return code;
    return t('speech.unavailable');
  };

  return (
    <AccessibleShell title={t('speech.title')} subtitle={t('speech.subtitle')} right={<LanguageControl />}>
      <View style={[styles.statusCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={[styles.recordDot, state === 'listening' && styles.recordDotLive]} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.statusTitle, { color: colors.text, fontSize: 20 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
            {stateText}
          </Text>
          <Text style={[styles.statusMessage, { color: colors.textSecondary, fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
            {message}
          </Text>
        </View>
      </View>

      <TranslationResultCard result={visual} />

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

      <ActionButton
        variant="primary"
        icon={state === 'listening' ? 'stop.fill' : 'mic.fill'}
        label={state === 'listening' ? t('speech.stop') : t('speech.start')}
        description={t('speech.privacy')}
        onPress={state === 'listening' ? stop : start}
      />
    </AccessibleShell>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    minHeight: 84,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recordDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#34C759',
  },
  recordDotLive: {
    backgroundColor: '#FF3B30',
  },
  statusTitle: {
    lineHeight: 27,
  },
  statusMessage: {
    marginTop: 3,
    lineHeight: 20,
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
});

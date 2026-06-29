import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from '@/components/ui/SymbolView';
import { useTranslation } from 'react-i18next';

import { TranslationResultCard } from '@/components/production/TranslationResultCard';
import { phraseRepository, translationService } from '@/services/productionServices';
import { PhraseRecord, VisualTranslationResult } from '@/types/production';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function PhraseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const [phrase, setPhrase] = useState<PhraseRecord | null>(null);
  const [visual, setVisual] = useState<VisualTranslationResult | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(false);
  const controlsProgress = useRef(new Animated.Value(0)).current;

  const load = useCallback(async () => {
    if (!id) return;
    const next = await phraseRepository.findById(id);
    setPhrase(next);
    setVisual(next ? translationService.translatePhrase(next) : null);
    setIsFavorite(next ? await phraseRepository.isFavorite(next.id) : false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(useCallback(() => {
    load();
  }, [load]));

  useEffect(() => {
    Animated.timing(controlsProgress, {
      toValue: controlsVisible ? 1 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [controlsProgress, controlsVisible]);

  const toggleFavorite = async () => {
    if (!phrase) return;
    const next = await phraseRepository.toggleFavorite(phrase.id);
    setIsFavorite(next);
    setControlsVisible(true);
  };

  const recordUse = async () => {
    if (phrase) {
      setVisual(translationService.translatePhrase(phrase));
      setReplayKey((value) => value + 1);
      setControlsVisible(false);
    }
  };

  const handOpacity = controlsProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.18],
  });
  const hintOpacity = controlsProgress.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [1, 0.15, 0],
  });
  const hintTranslateY = controlsProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 12],
  });
  const panelOpacity = controlsProgress.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [0, 0.35, 1],
  });
  const panelTranslateY = controlsProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [150, 0],
  });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Pressable style={styles.stagePressArea} onPress={() => setControlsVisible((value) => !value)}>
        <Animated.View style={[styles.handLayer, { opacity: handOpacity }]}>
          <TranslationResultCard result={visual} replayKey={replayKey} variant="fullscreen" />
        </Animated.View>

        <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 10) }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            onPress={() => router.back()}
            style={[styles.back, { backgroundColor: colors.card }]}
          >
            <SymbolView name="xmark" size={20} tintColor={colors.text} />
          </Pressable>
          <View style={[styles.modePill, { backgroundColor: colors.card }]}>
            <Text style={[styles.modeText, { color: Brand.primary, fontFamily: getFontFamily('sansBold') }]}>
              {t('phrase.details')}
            </Text>
          </View>
        </View>

        <Animated.View
          pointerEvents={controlsVisible ? 'none' : 'auto'}
          style={[
            styles.tapHint,
            {
              backgroundColor: colors.card,
              bottom: Math.max(insets.bottom + 18, 30),
              opacity: hintOpacity,
              transform: [{ translateY: hintTranslateY }],
            },
          ]}
        >
            <Text style={[styles.tapHintText, { color: colors.text, fontFamily: getFontFamily('sansBold') }]}>
              {t('phrase.tapForControls')}
            </Text>
        </Animated.View>
      </Pressable>

      {phrase ? (
        <Animated.View
          pointerEvents={controlsVisible ? 'auto' : 'none'}
          style={[
            styles.controlPanel,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              paddingBottom: Math.max(insets.bottom, 16),
              opacity: panelOpacity,
              transform: [{ translateY: panelTranslateY }],
            },
          ]}
        >
          <View style={styles.panelHeader}>
            <View style={styles.panelText}>
              <Text style={[styles.category, { color: Brand.primary, fontFamily: getFontFamily('sansBold') }]}>
                {t(`categories.${phrase.category}`)}
              </Text>
              <Text
                numberOfLines={3}
                adjustsFontSizeToFit
                minimumFontScale={0.78}
                style={[styles.text, { color: colors.text, fontSize: 25 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}
              >
                {phrase.text}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isFavorite ? t('phrase.unfavorite') : t('phrase.favorite')}
              onPress={toggleFavorite}
              style={[styles.iconButton, { backgroundColor: isFavorite ? '#FFF4CC' : colors.backgroundElement }]}
            >
              <SymbolView name={isFavorite ? 'star.fill' : 'star'} size={24} tintColor={isFavorite ? '#FFB800' : colors.text} />
            </Pressable>
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('phrase.quick')}
              onPress={recordUse}
              style={({ pressed }) => [
                styles.primaryAction,
                { backgroundColor: Brand.primary, transform: [{ scale: pressed ? 0.98 : 1 }] },
              ]}
            >
              <SymbolView name="play.fill" size={22} tintColor="#FFFFFF" />
              <Text style={[styles.primaryActionText, { fontFamily: getFontFamily('sansBold') }]}>
                {t('phrase.quick')}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('phrase.hideControls')}
              onPress={() => setControlsVisible(false)}
              style={[styles.secondaryAction, { backgroundColor: colors.backgroundElement }]}
            >
              <SymbolView name="eye.slash.fill" size={20} tintColor={colors.text} />
            </Pressable>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  stagePressArea: {
    flex: 1,
  },
  handLayer: {
    flex: 1,
  },
  topBar: {
    position: 'absolute',
    left: Spacing.four,
    right: Spacing.four,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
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
  modePill: {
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
  modeText: {
    fontSize: 13,
    textTransform: 'uppercase',
  },
  tapHint: {
    position: 'absolute',
    left: Spacing.four,
    right: Spacing.four,
    minHeight: 54,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    shadowColor: '#0B4D94',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  tapHintText: {
    fontSize: 15,
    textAlign: 'center',
  },
  controlPanel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: Spacing.four,
    paddingHorizontal: Spacing.four,
    gap: 18,
    shadowColor: '#0B4D94',
    shadowOpacity: 0.16,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: -10 },
    elevation: 12,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  panelText: {
    flex: 1,
    gap: 8,
  },
  category: {
    fontSize: 13,
    textTransform: 'uppercase',
  },
  text: {
    lineHeight: 32,
  },
  iconButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  primaryAction: {
    flex: 1,
    minHeight: 58,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  secondaryAction: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

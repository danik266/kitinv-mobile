import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { ResizeMode, Video } from 'expo-av';
import { SymbolView } from '@/components/ui/SymbolView';
import { Brand } from '@/constants/theme';
import { VisualTranslation } from '@/lib/translationResolver';
import { textToGestures } from '@/lib/gestureRecognizer';

interface VisualTranslationCardProps {
  visual: VisualTranslation | null;
  isPlaying: boolean;
  replayKey: number;
  fontScale: number;
}

export function VisualTranslationCard({
  visual,
  isPlaying,
  replayKey,
  fontScale,
}: VisualTranslationCardProps) {
  const pulse = useRef(new Animated.Value(1)).current;
  const wrist = useRef(new Animated.Value(0)).current;
  const fingerCurls = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const avatarSteps = useMemo(() => {
    if (visual?.type !== 'avatar') {
      return [];
    }

    return textToGestures(normalizeForDactyl(visual.text)).filter((step) => step.char !== ' ');
  }, [visual]);

  useEffect(() => {
    if (!isPlaying) {
      pulse.setValue(1);
      return;
    }

    Animated.sequence([
      Animated.timing(pulse, { toValue: 1.06, duration: 220, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [isPlaying, pulse, replayKey]);

  useEffect(() => {
    if (visual?.type !== 'avatar' || avatarSteps.length === 0) {
      return;
    }

    let stepIndex = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const showStep = () => {
      const step = avatarSteps[stepIndex];
      setActiveStepIndex(stepIndex);
      animateStep(step?.fingerKey, step?.palm);
      stepIndex += 1;

      if (stepIndex < avatarSteps.length) {
        timer = setTimeout(showStep, 720);
      }
    };

    showStep();

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [avatarSteps, fingerCurls, replayKey, visual, wrist]);

  if (!visual) {
    return (
      <View style={styles.card} accessibilityRole="summary" accessibilityLabel="Область визуального перевода пуста">
        <View style={styles.emptyIcon}>
          <SymbolView name="hand.raised.fill" size={58} tintColor={Brand.primary} />
        </View>
        <Text style={[styles.title, { fontSize: 22 * fontScale }]}>Визуальный перевод</Text>
        <Text style={[styles.description, { fontSize: 15 * fontScale }]}>
          Выберите фразу или нажмите микрофон
        </Text>
      </View>
    );
  }

  if (visual.type === 'video') {
    return (
      <View style={styles.card} accessibilityRole="image" accessibilityLabel={`Видео жеста. ${visual.text}`}>
        <Video
          key={`${visual.phrase.id}-${replayKey}`}
          source={visual.videoAsset}
          style={styles.video}
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay={isPlaying}
          isLooping={false}
          useNativeControls
        />
        <Text style={[styles.title, { fontSize: 19 * fontScale }]}>{visual.title}</Text>
        <Text style={[styles.description, { fontSize: 13 * fontScale }]}>{visual.description}</Text>
      </View>
    );
  }

  if (visual.type === 'avatar') {
    return (
      <View style={styles.card} accessibilityRole="image" accessibilityLabel={`3D жест. ${visual.text}`}>
        <Animated.View style={[styles.avatarStage, { transform: [{ scale: pulse }] }]}>
          <View style={styles.avatarHalo} />
          <AnimatedGestureHand fingerCurls={fingerCurls} wrist={wrist} />
          <View style={styles.currentSignBadge}>
            <Text style={styles.currentSignText}>
              {avatarSteps[activeStepIndex]?.char ?? '...'}
            </Text>
          </View>
          <View style={styles.gestureBadge}>
            <Text style={styles.gestureBadgeText}>
              {Math.min(activeStepIndex + 1, Math.max(avatarSteps.length, 1))}/{Math.max(avatarSteps.length, 1)}
            </Text>
          </View>
        </Animated.View>
        <Text style={[styles.title, { fontSize: 19 * fontScale }]}>{visual.title}</Text>
        <Text style={[styles.description, { fontSize: 13 * fontScale }]}>{visual.description}</Text>
      </View>
    );
  }

  return (
    <View style={styles.card} accessibilityRole="image" accessibilityLabel={`Текстовая подсказка. ${visual.text}`}>
      <View style={styles.fallbackStage}>
        <SymbolView name={visual.pictogram as any} size={72} tintColor={Brand.primary} />
      </View>
      <Text style={[styles.title, { fontSize: 19 * fontScale }]}>{visual.title}</Text>
      <Text style={[styles.description, { fontSize: 13 * fontScale }]}>{visual.description}</Text>
    </View>
  );

  function animateStep(fingerKey?: string, palm = true) {
    const curls = fingerKey
      ? fingerKey.split('').map((value) => (value === '1' ? 0 : 1))
      : [0, 0, 0, 0, 0];

    Animated.parallel([
      ...fingerCurls.map((value, index) => Animated.timing(value, {
        toValue: curls[index] ?? 0,
        duration: 360,
        useNativeDriver: true,
      })),
      Animated.timing(wrist, {
        toValue: palm === false ? 0.95 : 0,
        duration: 360,
        useNativeDriver: true,
      }),
    ]).start();
  }
}

interface AnimatedGestureHandProps {
  fingerCurls: Animated.Value[];
  wrist: Animated.Value;
}

function AnimatedGestureHand({ fingerCurls, wrist }: AnimatedGestureHandProps) {
  const wristRotate = wrist.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-18deg', '18deg'],
  });

  return (
    <Animated.View style={[styles.handWrap, { transform: [{ perspective: 700 }, { scale: 0.82 }, { rotateZ: wristRotate }] }]}>
      <View style={styles.palm}>
        <View style={styles.palmHighlight} />
      </View>
      {fingerCurls.map((curl, index) => (
        <Finger key={index} index={index} curl={curl} />
      ))}
      <View style={styles.wristBase} />
    </Animated.View>
  );
}

function Finger({ index, curl }: { index: number; curl: Animated.Value }) {
  const specs = fingerSpecs[index];
  const rotate = curl.interpolate({
    inputRange: [0, 1],
    outputRange: [`${specs.openRotation}deg`, `${specs.closedRotation}deg`],
  });
  const translateY = curl.interpolate({
    inputRange: [0, 1],
    outputRange: [0, specs.closedDrop],
  });
  const scaleY = curl.interpolate({
    inputRange: [0, 1],
    outputRange: [1, specs.closedScale],
  });

  return (
    <Animated.View
      style={[
        styles.finger,
        {
          left: specs.left,
          top: specs.top,
          width: specs.width,
          height: specs.height,
          borderRadius: specs.width / 2,
          transform: [
            { translateY },
            { rotateZ: rotate },
            { scaleY },
          ],
        },
      ]}
    >
      <View style={styles.fingerTip} />
      <View style={[styles.fingerJoint, { top: specs.height * 0.38 }]} />
      <View style={[styles.fingerJoint, { top: specs.height * 0.64 }]} />
    </Animated.View>
  );
}

const fingerSpecs = [
  { left: 32, top: 78, width: 28, height: 76, openRotation: -54, closedRotation: -104, closedDrop: 18, closedScale: 0.68 },
  { left: 58, top: 10, width: 25, height: 105, openRotation: -8, closedRotation: 64, closedDrop: 42, closedScale: 0.55 },
  { left: 83, top: 4, width: 26, height: 112, openRotation: 0, closedRotation: 72, closedDrop: 44, closedScale: 0.52 },
  { left: 110, top: 13, width: 24, height: 101, openRotation: 9, closedRotation: 76, closedDrop: 40, closedScale: 0.55 },
  { left: 133, top: 30, width: 22, height: 84, openRotation: 18, closedRotation: 82, closedDrop: 34, closedScale: 0.58 },
];

function normalizeForDactyl(text: string) {
  return text
    .toUpperCase()
    .replace(/[ӘƏ]/g, 'А')
    .replace(/Ғ/g, 'Г')
    .replace(/Қ/g, 'К')
    .replace(/Ң/g, 'Н')
    .replace(/Ө/g, 'О')
    .replace(/[ҰҮ]/g, 'У')
    .replace(/Һ/g, 'Х')
    .replace(/І/g, 'И')
    .replace(/Ё/g, 'Е')
    .replace(/[ЪЬ]/g, '')
    .replace(/[^А-Я ]/g, ' ');
}

const styles = StyleSheet.create({
  card: {
    minHeight: 292,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(33,130,252,0.12)',
    shadowColor: '#0A2A5C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
  },
  emptyIcon: {
    width: 116,
    height: 116,
    borderRadius: 58,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.primaryFaded15,
    marginBottom: 14,
  },
  video: {
    width: '100%',
    height: 204,
    borderRadius: 16,
    backgroundColor: '#EEF4FC',
    marginBottom: 14,
  },
  avatarStage: {
    width: 236,
    height: 236,
    borderRadius: 118,
    backgroundColor: Brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    overflow: 'visible',
  },
  handWrap: {
    width: 188,
    height: 188,
    position: 'relative',
  },
  palm: {
    position: 'absolute',
    left: 54,
    top: 88,
    width: 92,
    height: 78,
    borderRadius: 32,
    backgroundColor: '#EAF5FF',
    borderWidth: 2,
    borderColor: '#0D4F9E',
    shadowColor: '#072753',
    shadowOffset: { width: 5, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  palmHighlight: {
    position: 'absolute',
    left: 18,
    top: 16,
    width: 52,
    height: 34,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: 'rgba(13,79,158,0.42)',
    borderRadius: 20,
    transform: [{ rotateZ: '-14deg' }],
  },
  finger: {
    position: 'absolute',
    backgroundColor: '#EAF5FF',
    borderWidth: 2,
    borderColor: '#0D4F9E',
    transformOrigin: 'bottom',
    shadowColor: '#072753',
    shadowOffset: { width: 3, height: 5 },
    shadowOpacity: 0.24,
    shadowRadius: 6,
  },
  fingerTip: {
    position: 'absolute',
    left: 5,
    right: 5,
    top: 5,
    height: 9,
    borderRadius: 8,
    backgroundColor: 'rgba(13,79,158,0.2)',
  },
  fingerJoint: {
    position: 'absolute',
    left: 5,
    right: 5,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(13,79,158,0.42)',
  },
  wristBase: {
    position: 'absolute',
    left: 78,
    top: 154,
    width: 54,
    height: 58,
    borderRadius: 22,
    backgroundColor: '#EAF5FF',
    borderWidth: 2,
    borderColor: '#0D4F9E',
  },
  avatarHalo: {
    position: 'absolute',
    width: 142,
    height: 142,
    borderRadius: 71,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.24)',
  },
  gestureBadge: {
    position: 'absolute',
    bottom: 18,
    right: 18,
    minWidth: 46,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: 'rgba(5,20,41,0.32)',
  },
  gestureBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  currentSignBadge: {
    position: 'absolute',
    left: -26,
    bottom: 22,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#072753',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.24,
    shadowRadius: 10,
  },
  currentSignText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
  },
  fallbackStage: {
    width: 164,
    height: 164,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF6FF',
    marginBottom: 14,
  },
  title: {
    color: '#051429',
    fontWeight: '900',
    textAlign: 'center',
  },
  description: {
    color: '#5E6D7E',
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 6,
  },
});

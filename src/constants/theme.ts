/**
 * SAMGA Design System
 * Цвета: Фирменный бело-голубой (#2182FC)
 */

import '@/global.css';
import { Platform } from 'react-native';

export const Brand = {
  primary: '#2182FC', // Ваш основной голубой
  primaryLight: '#58A1FF',
  primaryDark: '#0061D9',
  primaryFaded: 'rgba(33, 130, 252, 0.08)',
  primaryFaded15: 'rgba(33, 130, 252, 0.15)',
  gradient: ['#2182FC', '#58A1FF'] as [string, string],
  gradientDeep: ['#0061D9', '#2182FC'] as [string, string],
} as const;

export const Colors = {
  light: {
    text: '#051429',
    textSecondary: '#6B7B8D',
    background: '#FFFFFF',
    backgroundElement: '#F0F6FF', // Очень легкий голубой оттенок
    backgroundSelected: '#E3EEFB',
    card: '#FFFFFF',
    cardBorder: 'rgba(33, 130, 252, 0.12)',
    primary: Brand.primary,
    primaryLight: Brand.primaryLight,
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
    divider: '#E8EDF2',
  },
  dark: {
    text: '#F5F7FA',
    textSecondary: '#8E9BAA',
    background: '#050A14', // Глубокий темный
    backgroundElement: '#0D1524',
    backgroundSelected: '#16243D',
    card: '#0D1524',
    cardBorder: 'rgba(33, 130, 252, 0.2)',
    primary: Brand.primary,
    primaryLight: Brand.primaryLight,
    success: '#30D158',
    warning: '#FFD60A',
    error: '#FF453A',
    divider: '#16243D',
  },
  highContrast: {
    text: '#000000',
    textSecondary: '#000000',
    background: '#FFFFFF',
    backgroundElement: '#F0F0F0',
    backgroundSelected: '#000000',
    card: '#FFFFFF',
    cardBorder: '#000000',
    primary: '#000000',
    primaryLight: '#000000',
    success: '#008000',
    warning: '#808000',
    error: '#FF0000',
    divider: '#000000',
  }
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = {
  sans: 'Manrope_500Medium',
  sansMedium: 'Manrope_600SemiBold',
  sansSemiBold: 'Manrope_700Bold',
  sansBold: 'Manrope_800ExtraBold',
  headMedium: 'Manrope_600SemiBold',
  headSemiBold: 'Manrope_700Bold',
  headBold: 'Manrope_800ExtraBold',
  headExtraBold: 'Manrope_800ExtraBold',
  dyslexic: 'OpenDyslexic',
};

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
  eight: 64,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 9999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

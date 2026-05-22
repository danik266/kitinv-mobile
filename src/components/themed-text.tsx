import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const { getFontFamily, fontSizeMultiplier } = useAccessibility();

  const getStyleForType = () => {
    switch (type) {
      case 'title':
        return { fontSize: 48 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), lineHeight: 52 * fontSizeMultiplier };
      case 'subtitle':
        return { fontSize: 32 * fontSizeMultiplier, fontFamily: getFontFamily('headBold'), lineHeight: 44 * fontSizeMultiplier };
      case 'small':
        return { fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sans'), lineHeight: 20 * fontSizeMultiplier };
      case 'smallBold':
        return { fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), lineHeight: 20 * fontSizeMultiplier };
      case 'link':
      case 'linkPrimary':
        return { fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium'), lineHeight: 30 * fontSizeMultiplier };
      case 'code':
        return { fontSize: 12 * fontSizeMultiplier, fontFamily: getFontFamily('sansSemiBold') };
      default:
        return { fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sans'), lineHeight: 24 * fontSizeMultiplier };
    }
  };

  return (
    <Text
      style={[
        { color: theme[themeColor ?? 'text'] },
        getStyleForType(),
        type === 'linkPrimary' && { color: '#3c87f7' },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({});

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from '@/components/ui/SymbolView';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

interface ShellProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}

export function AccessibleShell({ title, subtitle, right, children }: ShellProps) {
  const insets = useSafeAreaInsets();
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderColor: colors.cardBorder }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text, fontSize: 29 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: 15 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 112 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

interface ActionButtonProps {
  label: string;
  description?: string;
  icon: string;
  onPress: () => void;
  variant?: 'primary' | 'card' | 'danger';
  style?: ViewStyle;
}

export function ActionButton({ label, description, icon, onPress, variant = 'card', style }: ActionButtonProps) {
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const primary = variant === 'primary';
  const danger = variant === 'danger';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={description ? `${label}. ${description}` : label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        {
          backgroundColor: primary ? Brand.primary : colors.card,
          borderColor: danger ? colors.error : colors.cardBorder,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        danger && { borderWidth: 2 },
        style,
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: primary ? 'rgba(255,255,255,0.18)' : Brand.primaryFaded }]}>
        <SymbolView name={icon as any} size={28} tintColor={primary ? '#FFFFFF' : danger ? colors.error : Brand.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.actionLabel, { color: primary ? '#FFFFFF' : danger ? colors.error : colors.text, fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
          {label}
        </Text>
        {description ? (
          <Text style={[styles.actionDescription, { color: primary ? 'rgba(255,255,255,0.82)' : colors.textSecondary, fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
            {description}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  return (
    <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
      {children}
    </Text>
  );
}

export function EmptyState({ icon, title, text }: { icon: string; title: string; text: string }) {
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  return (
    <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <SymbolView name={icon as any} size={44} tintColor={Brand.primary} />
      <Text style={[styles.emptyTitle, { color: colors.text, fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
        {title}
      </Text>
      <Text style={[styles.emptyText, { color: colors.textSecondary, fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
        {text}
      </Text>
    </View>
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
  title: {
    letterSpacing: 0,
  },
  subtitle: {
    marginTop: 4,
    lineHeight: 22,
  },
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  actionButton: {
    minHeight: 92,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    lineHeight: 25,
  },
  actionDescription: {
    marginTop: 3,
    lineHeight: 19,
  },
  sectionTitle: {
    marginTop: 8,
  },
  empty: {
    minHeight: 150,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyTitle: {
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 20,
  },
});

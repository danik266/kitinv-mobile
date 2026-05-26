import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { Brand, Colors } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

function HiddenTab() {
  return null;
}

export default function TabLayout() {
  const { t } = useTranslation();
  const { fontSizeMultiplier, colors } = useAccessibility();

  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Brand.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: Colors.light.divider,
          height: Platform.OS === 'ios' ? 90 : 68,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11 * fontSizeMultiplier,
          fontWeight: '800',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color }) => <SymbolView name="house.fill" size={23} tintColor={color} />,
        }}
      />
      <Tabs.Screen
        name="speech"
        options={{
          title: t('tabs.speech'),
          tabBarIcon: ({ color }) => <SymbolView name="mic.fill" size={23} tintColor={color} />,
        }}
      />
      <Tabs.Screen
        name="phrases"
        options={{
          title: t('tabs.phrases'),
          tabBarIcon: ({ color }) => <SymbolView name="list.bullet.rectangle.portrait.fill" size={23} tintColor={color} />,
        }}
      />
      <Tabs.Screen
        name="instructions"
        options={{
          title: t('tabs.instructions'),
          tabBarIcon: ({ color }) => <SymbolView name="checklist" size={23} tintColor={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.settings'),
          tabBarIcon: ({ color }) => <SymbolView name="gearshape.fill" size={23} tintColor={color} />,
        }}
      />

      <Tabs.Screen name="translator" options={{ tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="discounts" options={{ tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="camera" options={{ tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="education" options={{ tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="chats" options={{ tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }} />
    </Tabs>
  );
}

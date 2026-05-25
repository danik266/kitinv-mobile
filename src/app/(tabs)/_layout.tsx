import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { Colors, Brand } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

function HiddenTab() { return null; }

export default function TabLayout() {
  const { t } = useTranslation();
  const colors = Colors.light;
  const { handlePress, activeElementId, fontSizeMultiplier, userRole } = useAccessibility();

  const renderTabButton = (route: string, label: string, props: any) => (
    <Pressable
      {...props}
      onPress={() => handlePress(`tab-${route}`, props.onPress, `Вкладка ${label}`)}
      style={[
        props.style,
        activeElementId === `tab-${route}` && { 
          backgroundColor: 'rgba(52, 120, 246, 0.1)',
          borderRadius: 12,
          margin: 4,
        }
      ]}
    />
  );

  const isVolunteer = userRole === 'volunteer';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Brand.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopWidth: 0,
          elevation: 0,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 30 : 10,
        },
        tabBarLabelStyle: {
          fontSize: 11 * fontSizeMultiplier,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="translator"
        options={{
          title: t('tabs.translator'),
          tabBarIcon: ({ color }) => (
            <SymbolView name="bubble.left.and.bubble.right.fill" size={24} tintColor={color} />
          ),
          tabBarButton: (props) => renderTabButton('translator', t('tabs.translator'), props),
        }}
      />
      <Tabs.Screen
        name="phrases"
        options={{
          title: t('tabs.phrases'),
          tabBarIcon: ({ color }) => (
            <SymbolView name="list.bullet.rectangle.portrait.fill" size={24} tintColor={color} />
          ),
          tabBarButton: (props) => renderTabButton('phrases', t('tabs.phrases'), props),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.station'),
          tabBarIcon: ({ color }) => (
            <SymbolView name="map.fill" size={24} tintColor={color} />
          ),
          tabBarButton: (props) => renderTabButton('index', t('tabs.station'), props),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.settings'),
          tabBarIcon: ({ color }) => (
            <SymbolView name="gearshape.fill" size={24} tintColor={color} />
          ),
          tabBarButton: (props) => renderTabButton('profile', t('tabs.settings'), props),
        }}
      />
      
      {/* Скрытые старые вкладки */}
      <Tabs.Screen name="discounts" options={{ tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="camera" options={{ tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="education" options={{ tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="chats" options={{ tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }} />
    </Tabs>
  );
}

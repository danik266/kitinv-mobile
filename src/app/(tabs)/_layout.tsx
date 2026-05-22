import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { Colors, Brand } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

function HiddenTab() { return null; }

export default function TabLayout() {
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
        name="index"
        options={{
          title: isVolunteer ? 'Главная' : 'Карта',
          tabBarIcon: ({ color }) => (
            <SymbolView name={isVolunteer ? "house.fill" : "map.fill"} size={24} tintColor={color} />
          ),
          tabBarButton: (props) => renderTabButton('index', isVolunteer ? 'Главная' : 'Карта', props),
        }}
      />
      <Tabs.Screen
        name="discounts"
        options={{
          tabBarButton: HiddenTab,
          tabBarItemStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="translator"
        options={{
          title: 'Перевод',
          tabBarIcon: ({ color }) => (
            <SymbolView name="bubble.left.and.bubble.right.fill" size={24} tintColor={color} />
          ),
          ...(isVolunteer
            ? { tabBarButton: HiddenTab, tabBarItemStyle: { display: 'none' } }
            : { tabBarButton: (props: any) => renderTabButton('translator', 'Перевод', props) }
          ),
        }}
      />
      <Tabs.Screen
        name="camera"
        options={{
          tabBarButton: HiddenTab,
          tabBarItemStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="education"
        options={{
          title: isVolunteer ? 'Стажировка' : 'Обучение',
          tabBarIcon: ({ color }) => (
            <SymbolView name={isVolunteer ? "briefcase.fill" : "book.fill"} size={24} tintColor={color} />
          ),
          tabBarButton: (props) => renderTabButton('education', isVolunteer ? 'Стажировка' : 'Обучение', props),
        }}
      />
      <Tabs.Screen
        name="chats"
        options={{
          title: isVolunteer ? 'Чаты' : 'Сообщество',
          tabBarIcon: ({ color }) => (
            <SymbolView name={isVolunteer ? "message.fill" : "person.2.fill"} size={24} tintColor={color} />
          ),
          tabBarButton: (props) => renderTabButton('chats', isVolunteer ? 'Чаты' : 'Сообщество', props),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Профиль',
          tabBarIcon: ({ color }) => (
            <SymbolView name="person.fill" size={24} tintColor={color} />
          ),
          tabBarButton: (props) => renderTabButton('profile', 'Профиль', props),
        }}
      />
    </Tabs>
  );
}

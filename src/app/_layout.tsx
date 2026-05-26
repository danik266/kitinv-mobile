import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
  IBMPlexSans_700Bold,
} from '@expo-google-fonts/ibm-plex-sans';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AccessibilityProvider } from '@/context/AccessibilityContext';
import { AuthProvider } from '@/context/AuthContext';
import { GamificationProvider } from '@/context/GamificationContext';
import { Brand } from '@/constants/theme';
import '@/lib/i18n';

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const [fontsLoaded, fontError] = useFonts({
    OpenDyslexic: require('../../assets/fonts/OpenDyslexic-Regular.otf'),
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
    IBMPlexSans_700Bold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  const [ready, setReady] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!fontsLoaded && !fontError) return;
    
    async function finishBoot() {
      await SplashScreen.hideAsync();
      setReady(true);
    }

    finishBoot();
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (ready && isMounted) {
      router.replace('/(tabs)');
    }
  }, [ready, isMounted]);

  if (!ready || !isMounted) {
    return <View style={{ flex: 1, backgroundColor: Brand.primary }} />;
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="auth" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
        <Stack.Screen name="phrase/[id]" options={{ presentation: 'card', animation: 'slide_from_right' }} />
        <Stack.Screen name="navigation-map" options={{ presentation: 'card', animation: 'slide_from_right' }} />
        <Stack.Screen name="admin-phrases" options={{ presentation: 'card', animation: 'slide_from_right' }} />
        <Stack.Screen name="statistics" options={{ presentation: 'card', animation: 'slide_from_right' }} />
        <Stack.Screen name="about" options={{ presentation: 'card', animation: 'slide_from_right' }} />
        <Stack.Screen name="discount/[id]" options={{ presentation: 'card', animation: 'slide_from_right' }} />
        <Stack.Screen name="course/[id]" options={{ presentation: 'card', animation: 'slide_from_right' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AccessibilityProvider>
      <GamificationProvider>
        <AuthProvider>
          <RootLayoutNav />
        </AuthProvider>
      </GamificationProvider>
    </AccessibilityProvider>
  );
}

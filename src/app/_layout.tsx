import AsyncStorage from '@react-native-async-storage/async-storage';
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
  const [initialRoute, setInitialRoute] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!fontsLoaded && !fontError) return;
    
    async function checkInitialRoute() {
      try {
        const done = await AsyncStorage.getItem('@samga_onboarding_complete');
        setInitialRoute(done === 'true' ? '/(tabs)' : '/onboarding');
      } catch (e) {
        setInitialRoute('/onboarding');
      } finally {
        await SplashScreen.hideAsync();
        setReady(true);
      }
    }
    
    checkInitialRoute();
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (ready && isMounted && initialRoute) {
      // Use replace only after both layout is ready and initial route is determined
      router.replace(initialRoute as any);
    }
  }, [ready, isMounted, initialRoute]);

  if (!ready || !isMounted || !initialRoute) {
    return <View style={{ flex: 1, backgroundColor: Brand.primary }} />;
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" options={{ redirect: true }} />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="auth" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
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

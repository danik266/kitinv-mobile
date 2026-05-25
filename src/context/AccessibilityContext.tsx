import React, { createContext, useContext, useState, useCallback } from 'react';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/constants/theme';

export type UserRole = 'student' | 'volunteer' | null;

interface AccessibilityContextType {
  fontSizeMultiplier: number;
  isScreenReaderEnabled: boolean;
  setFontSizeMultiplier: (val: number) => void;
  setScreenReaderEnabled: (val: boolean) => void;
  speak: (text: string) => void;
  stopSpeak: () => void;
  handlePress: (id: string, action: () => void, speakText: string) => void;
  activeElementId: string | null;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
   isDyslexiaFont: boolean;
   setDyslexiaFont: (val: boolean) => void;
   isHighContrast: boolean;
   setHighContrast: (val: boolean) => void;
   getFontFamily: (type: 'sans' | 'sansMedium' | 'sansSemiBold' | 'sansBold' | 'headMedium' | 'headSemiBold' | 'headBold' | 'headExtraBold') => string;
   getLineHeight: (fontSize: number) => number;
   colors: typeof Colors.light;
 }

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [fontSizeMultiplier, setFontSizeMultiplierState] = useState(1);
  const [isScreenReaderEnabled, setScreenReaderEnabledState] = useState(true);
  const [activeElementId, setActiveElementId] = useState<string | null>(null);
  const [userRole, setUserRoleState] = useState<UserRole>(null);
  const [isDyslexiaFont, setDyslexiaFontState] = useState(false);
  const [isHighContrast, setHighContrastState] = useState(false);

  // Загрузка настроек
  React.useEffect(() => {
    async function init() {
      try {

        const savedSize = await AsyncStorage.getItem('@samga_font_size');
        const savedReader = await AsyncStorage.getItem('@samga_screen_reader');
        const savedRole = await AsyncStorage.getItem('@samga_user_role');
        const savedDyslexia = await AsyncStorage.getItem('@samga_dyslexia_font');
        const savedContrast = await AsyncStorage.getItem('@samga_high_contrast');
        
        if (savedSize) {
          setFontSizeMultiplierState(parseFloat(savedSize));
        }
        
        if (savedReader === 'false') {
          setScreenReaderEnabledState(false);
        } else {
          setScreenReaderEnabledState(true);
          await AsyncStorage.setItem('@samga_screen_reader', 'true');
        }

        if (savedDyslexia === 'true') {
          setDyslexiaFontState(true);
        }

        if (savedContrast === 'true') {
          setHighContrastState(true);
        }

        if (savedRole === 'student' || savedRole === 'volunteer') {
          setUserRoleState(savedRole);
        }
      } catch (e) {
        console.warn('Init error:', e);
      }
    }
    init();
  }, []);

  const setFontSizeMultiplier = (val: number) => {
    setFontSizeMultiplierState(val);
    AsyncStorage.setItem('@samga_font_size', val.toString());
  };

  const setScreenReaderEnabled = (val: boolean) => {
    setScreenReaderEnabledState(val);
    AsyncStorage.setItem('@samga_screen_reader', val.toString());
    if (!val) Speech.stop();
  };

  const setDyslexiaFont = (val: boolean) => {
    setDyslexiaFontState(val);
    AsyncStorage.setItem('@samga_dyslexia_font', val.toString());
  };

  const setHighContrast = (val: boolean) => {
    setHighContrastState(val);
    AsyncStorage.setItem('@samga_high_contrast', val.toString());
  };

  const getFontFamily = useCallback((type: 'sans' | 'sansMedium' | 'sansSemiBold' | 'sansBold' | 'headMedium' | 'headSemiBold' | 'headBold' | 'headExtraBold') => {
    if (isDyslexiaFont) return 'OpenDyslexic';
    switch (type) {
      case 'sans': return 'Manrope_600SemiBold'; // Much bolder default (was 500)
      case 'sansMedium': return 'Manrope_700Bold';
      case 'sansSemiBold': return 'Manrope_800ExtraBold';
      case 'sansBold': return 'Manrope_800ExtraBold';
      case 'headMedium': return 'Manrope_700Bold';
      case 'headSemiBold': return 'Manrope_800ExtraBold';
      case 'headBold': return 'Manrope_800ExtraBold';
      case 'headExtraBold': return 'Manrope_800ExtraBold';
      default: return 'Manrope_600SemiBold';
    }
  }, [isDyslexiaFont]);

  const getLineHeight = useCallback((fontSize: number) => {
    // 1.4 is a good multiplier for accessibility
    return Math.round(fontSize * 1.35 * (fontSizeMultiplier > 1.2 ? 1.1 : 1));
  }, [fontSizeMultiplier]);

  const colors = (isHighContrast ? Colors.highContrast : Colors.light) as typeof Colors.light;

  const setUserRole = (role: UserRole) => {
    setUserRoleState(role);
    if (role) {
      AsyncStorage.setItem('@samga_user_role', role);
    } else {
      AsyncStorage.removeItem('@samga_user_role');
    }
  };

  const stopSpeak = useCallback(() => {
    Speech.stop();
  }, []);

  const speak = useCallback(async (text: string) => {
    if (isScreenReaderEnabled && text) {
      try {
        const speaking = await Speech.isSpeakingAsync();
        if (speaking) {
          await Speech.stop();
        }
        
        console.log('TTS Init:', text.substring(0, 40) + '...');
        
        Speech.speak(text, { 
          language: 'ru-RU',
          rate: 1.0,
          pitch: 1.0,
          onStart: () => console.log('TTS Started'),
          onDone: () => console.log('TTS Finished'),
          onError: (e) => console.error('TTS Error:', e),
        });
      } catch (e) {
        console.error('Speak fallback error:', e);
      }
    }
  }, [isScreenReaderEnabled]);

  const handlePress = useCallback((id: string, action: () => void, speakText: string) => {
    if (isScreenReaderEnabled) {
      speak(speakText);
      if (activeElementId !== id) {
        setActiveElementId(id);
        return; // Останавливаемся на первом клике (только фокус и озвучка)
      }
      // Если это второй клик по тому же элементу
      setActiveElementId(null);
      action();
    } else {
      action();
    }
  }, [isScreenReaderEnabled, speak, activeElementId]);

  return (
    <AccessibilityContext.Provider value={{
      fontSizeMultiplier,
      isScreenReaderEnabled,
      setFontSizeMultiplier,
      setScreenReaderEnabled,
      speak,
      stopSpeak,
      handlePress,
      activeElementId,
      userRole,
      setUserRole,
      isDyslexiaFont,
      setDyslexiaFont,
      isHighContrast,
      setHighContrast,
      getFontFamily,
      getLineHeight,
      colors,
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return context;
};


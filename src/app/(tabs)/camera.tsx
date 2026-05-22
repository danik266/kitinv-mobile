import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

export default function CameraEyeScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [lastObstacle, setLastObstacle] = useState('Нажмите на экран для сканирования');
  const { fontSizeMultiplier, getFontFamily, speak, colors } = useAccessibility();

  if (!permission) return <View style={styles.container}><ActivityIndicator size="large" /></View>;
  if (!permission.granted) {
    return (
      <View style={styles.containerAlert}>
        <Text style={[styles.text, { fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>Нам нужен доступ к камере, чтобы стать вашими "глазами".</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={[styles.buttonText, { fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>Разрешить камеру</Text>
        </Pressable>
      </View>
    );
  }

  const toggleCamera = () => {
    const next = facing === 'back' ? 'front' : 'back';
    setFacing(next);
    speak(next === 'back' ? 'Переключено на основную камеру' : 'Переключено на фронтальную камеру');
  };

  const analyzeFrame = async () => {
    if (isAnalyzing || !cameraRef.current) return;
    setIsAnalyzing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.7 });
      if (!photo?.base64) return;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.EXPO_PUBLIC_GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: 'Что ты видишь прямо перед собой на фото? Ответь коротко по-русски.' },
              { inline_data: { mime_type: 'image/jpeg', data: photo.base64 } }
            ]
          }],
          generationConfig: { temperature: 0.4 },
          safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
          ]
        })
      });

      const data = await response.json();
      
      if (data.error) {
        console.log('Gemini Error:', data.error);
        throw new Error(data.error.message);
      }
      
      let description = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!description) {
         description = 'Не удалось разобрать изображение. Попробуйте еще раз.';
      }
      
      setLastObstacle(description);
      Speech.stop();
      Speech.speak(description, { language: 'ru-RU', rate: 0.9, pitch: 1.1 });
      
    } catch (e) {
      setLastObstacle('Ошибка сети. Проверьте подключение.');
      Speech.speak('Ошибка сети. Проверьте подключение.', { language: 'ru-RU' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef} />
      
      <Pressable 
        style={styles.flipBtn} 
        onPress={toggleCamera}
        accessibilityLabel="Переключить камеру"
        accessibilityRole="button"
      >
        <Ionicons name="camera-reverse-outline" size={28} color="#fff" />
      </Pressable>

      <Pressable 
        style={styles.overlay} 
        onPress={analyzeFrame}
        accessibilityLabel="Просканировать препятствия"
        accessibilityHint="Делает снимок и озвучивает объекты впереди. Нажмите в любую точку экрана."
        accessibilityRole="button"
      >
        {isAnalyzing ? (
          <View style={styles.scanBox}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={[styles.scanText, { fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>Анализирую...</Text>
          </View>
        ) : (
          <View style={styles.scanBoxEmpty}>
            <Ionicons name="eye-outline" size={80} color="rgba(255,255,255,0.8)" />
            <Text style={[styles.scanTextSub, { fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('sansSemiBold') }]}>Нажмите для сканирования</Text>
          </View>
        )}
      </Pressable>

      <View style={[styles.footer, { backgroundColor: colors.background }]} accessible={true}>
        <Text style={[styles.resultText, { fontSize: 22 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), color: colors.text }]}>{lastObstacle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  containerAlert: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  camera: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)'
  },
  flipBtn: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  scanBox: {
    padding: 30,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    alignItems: 'center'
  },
  scanBoxEmpty: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 30,
  },
  scanText: { color: '#fff', fontSize: 18, marginTop: 15 },
  scanTextSub: { color: '#fff', fontSize: 18, marginTop: 15, textAlign: 'center' },
  footer: {
    padding: 30,
    paddingBottom: 40,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    minHeight: 140,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  resultText: {
    fontSize: 22,
    textAlign: 'center',
    lineHeight: 30,
  },
  text: { color: '#fff', fontSize: 18, textAlign: 'center', margin: 20 },
  button: { backgroundColor: '#3478F6', padding: 15, borderRadius: 12, alignSelf: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontSize: 18 }
});

import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SamgaLogo } from '@/components/SamgaLogo';
import { useAuth } from '@/context/AuthContext';
import { Brand, BorderRadius, Colors, Spacing } from '@/constants/theme';

export default function LoginScreen() {
  const c = Colors.light;
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Ошибка', 'Заполните все поля');
      return;
    }
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      Alert.alert('Ошибка', error.message);
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={[s.root, { backgroundColor: c.background }]}>
      <LinearGradient colors={[Brand.primary, Brand.primaryLight]} style={s.topGradient}>
        <SafeAreaView edges={['top']}>
          <Pressable style={s.backBtn} onPress={() => router.back()}>
            <Text style={s.backTxt}>← Назад</Text>
          </Pressable>
          <View style={s.logoArea}>
            <SamgaLogo size={80} color="#FFFFFF" />
            <Text style={s.logoTitle}>SAMGA</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView style={s.form} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Text style={[s.formTitle, { color: c.text }]}>Вход в аккаунт</Text>
        <Text style={[s.formSub, { color: c.textSecondary }]}>
          Введите email и пароль
        </Text>

        <View style={s.inputGroup}>
          <Text style={[s.label, { color: c.textSecondary }]}>Email</Text>
          <TextInput
            style={[s.input, { backgroundColor: c.backgroundElement, color: c.text, borderColor: c.cardBorder }]}
            placeholder="email@example.com"
            placeholderTextColor={c.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={s.inputGroup}>
          <Text style={[s.label, { color: c.textSecondary }]}>Пароль</Text>
          <TextInput
            style={[s.input, { backgroundColor: c.backgroundElement, color: c.text, borderColor: c.cardBorder }]}
            placeholder="••••••••"
            placeholderTextColor={c.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <Pressable style={s.submitBtn} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={s.submitTxt}>Войти</Text>
          )}
        </Pressable>

        <Pressable style={s.switchBtn} onPress={() => router.replace('/auth/register')}>
          <Text style={[s.switchTxt, { color: c.textSecondary }]}>
            Нет аккаунта? <Text style={{ color: Brand.primary, fontWeight: '700' }}>Регистрация</Text>
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  topGradient: { paddingBottom: Spacing.five },
  backBtn: { paddingHorizontal: Spacing.four, paddingTop: Spacing.two },
  backTxt: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  logoArea: { alignItems: 'center', marginTop: Spacing.four, gap: Spacing.two },
  logoTitle: { color: '#FFF', fontSize: 28, fontWeight: '800', letterSpacing: 1 },
  form: { flex: 1, paddingHorizontal: Spacing.four, paddingTop: Spacing.five },
  formTitle: { fontSize: 24, fontWeight: '800' },
  formSub: { fontSize: 15, marginTop: 4, marginBottom: Spacing.four },
  inputGroup: { marginBottom: Spacing.three },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.three, paddingVertical: 14, fontSize: 16 },
  submitBtn: { backgroundColor: Brand.primary, paddingVertical: 16, borderRadius: BorderRadius.md, alignItems: 'center', marginTop: Spacing.three },
  submitDisabled: { opacity: 0.5 },
  submitTxt: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  switchBtn: { alignItems: 'center', marginTop: Spacing.four },
  switchTxt: { fontSize: 15 },
});

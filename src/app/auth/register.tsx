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

export default function RegisterScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !fullName) {
      Alert.alert('Ошибка', 'Заполните все поля');
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, fullName);
    setLoading(false);
    if (error) {
      Alert.alert('Ошибка', error.message);
    } else {
      Alert.alert('Успех', 'Вы зарегистрированы как волонтер.', [
        { text: 'ОК', onPress: () => router.replace('/(tabs)') }
      ]);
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
            <SamgaLogo size={60} color="#FFFFFF" />
            <Text style={s.logoTitle}>SAMGA</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView style={s.form} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Text style={[s.formTitle, { color: c.text }]}>Регистрация</Text>
        <Text style={[s.formSub, { color: c.textSecondary }]}>Создайте аккаунт для SAMGA</Text>

        <View style={s.inputGroup}>
          <Text style={[s.label, { color: c.textSecondary }]}>Имя и фамилия</Text>
          <TextInput
            style={[s.input, { backgroundColor: c.backgroundElement, color: c.text, borderColor: c.cardBorder }]}
            placeholder="Иван Иванов"
            placeholderTextColor={c.textSecondary}
            value={fullName}
            onChangeText={setFullName}
          />
        </View>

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

        <Pressable style={s.submitBtn} onPress={handleRegister} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={s.submitTxt}>Зарегистрироваться</Text>
          )}
        </Pressable>

        <Pressable style={s.switchBtn} onPress={() => router.replace('/auth/login')}>
          <Text style={[s.switchTxt, { color: c.textSecondary }]}>
            Уже есть аккаунт? <Text style={{ color: Brand.primary, fontWeight: '700' }}>Войти</Text>
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  topGradient: { paddingBottom: Spacing.three },
  backBtn: { paddingHorizontal: Spacing.four, paddingTop: Spacing.two },
  backTxt: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  logoArea: { alignItems: 'center', marginTop: Spacing.two, gap: Spacing.one },
  logoTitle: { color: '#FFF', fontSize: 24, fontWeight: '800' },
  form: { flex: 1, paddingHorizontal: Spacing.four, paddingTop: Spacing.four },
  formTitle: { fontSize: 24, fontWeight: '800' },
  formSub: { fontSize: 15, marginTop: 4, marginBottom: Spacing.three },
  inputGroup: { marginBottom: Spacing.two },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.three, paddingVertical: 12, fontSize: 16 },
  submitBtn: { backgroundColor: Brand.primary, paddingVertical: 16, borderRadius: BorderRadius.md, alignItems: 'center', marginTop: Spacing.two },
  submitDisabled: { opacity: 0.5 },
  submitTxt: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  switchBtn: { alignItems: 'center', marginTop: Spacing.four },
  switchTxt: { fontSize: 15 },
});

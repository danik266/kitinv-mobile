import { Redirect } from 'expo-router';
import React from 'react';

/**
 * Корневой файл приложения.
 * Перенаправляет пользователя в папку (tabs).
 * Логика проверки онбординга и авторизации находится в src/app/_layout.tsx
 */
export default function Index() {
  return <Redirect href="/(tabs)" />;
}

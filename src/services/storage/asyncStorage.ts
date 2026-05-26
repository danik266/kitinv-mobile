import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageLike } from '@/types/production';

export const asyncStorage: StorageLike = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};

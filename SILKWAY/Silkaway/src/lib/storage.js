import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/** Telefonda shifrlangan xotira (Keychain / Keystore), web'da localStorage */
export const storage =
  Platform.OS === 'web'
    ? {
        get: async (key) => localStorage.getItem(key),
        set: async (key, value) => localStorage.setItem(key, value),
        remove: async (key) => localStorage.removeItem(key),
      }
    : { get: SecureStore.getItemAsync, set: SecureStore.setItemAsync, remove: SecureStore.deleteItemAsync };

import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import {
  createMMKV,
  deleteMMKV,
  existsMMKV,
  type MMKV,
} from 'react-native-mmkv';

import { toStateStorage } from './storage';

const STORAGE_ID = 'secure';
const KEY_NAME = 'secure-storage-key';
const KEY_OPTIONS: SecureStore.SecureStoreOptions = {
  // Readable while the phone is locked, as a notification can start the app
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

function readKey(): string | null {
  try {
    return SecureStore.getItem(KEY_NAME, KEY_OPTIONS);
  } catch (error) {
    // iOS refuses until the first unlock after a restart. The key is still
    // there, and replacing it would sign the user out.
    if (Platform.OS === 'ios') {
      throw error;
    }
    return null;
  }
}

function createKey(): string {
  // 32 characters, the length of an AES-256 key
  const key = Array.from(Crypto.getRandomBytes(16), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
  // Data from a lost key (a restored backup, for example) can't be read anymore
  if (existsMMKV(STORAGE_ID)) {
    deleteMMKV(STORAGE_ID);
  }
  SecureStore.setItem(KEY_NAME, key, KEY_OPTIONS);
  return key;
}

export function openSecureStorage(): MMKV {
  // Browsers have no keychain; use httpOnly cookies if web is a real target
  if (Platform.OS === 'web') {
    return createMMKV({ id: STORAGE_ID });
  }
  return createMMKV({
    id: STORAGE_ID,
    encryptionKey: readKey() ?? createKey(),
    encryptionType: 'AES-256',
  });
}

/** For tokens and other secrets; its key is kept in the Keychain or Keystore. */
export const secureStateStorage = toStateStorage(openSecureStorage());

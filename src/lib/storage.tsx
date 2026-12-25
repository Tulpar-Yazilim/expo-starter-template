import { createMMKV, type MMKV } from 'react-native-mmkv';
import { type StateStorage } from 'zustand/middleware/persist';

export const storage = createMMKV();

export function getItem<T>(key: string): T | null {
  const value = storage.getString(key);
  return value ? JSON.parse(value) : null;
}

export async function setItem<T>(key: string, value: T) {
  storage.set(key, JSON.stringify(value));
}

export async function removeItem(key: string) {
  storage.remove(key);
}

export const toStateStorage = (mmkv: MMKV): StateStorage => ({
  getItem: (name: string) => mmkv.getString(name) ?? null,
  setItem: (name: string, value: string) => {
    mmkv.set(name, value);
  },
  removeItem: (name: string) => {
    mmkv.remove(name);
  },
});

/** Not encrypted: preferences only. Secrets go to `secureStateStorage`. */
export const mmkvStorage = toStateStorage(storage);

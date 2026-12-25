import 'react-native-gesture-handler/jestSetup';

// react-hook form setup for testing
// @ts-ignore
global.window = {};
// @ts-ignore
global.window = global;

jest.mock('react-native-mmkv', () => {
  const sharedMockStorage = new Map<string, string>();
  const createStorage = () => ({
    getString: (key: string) => sharedMockStorage.get(key),
    set: (key: string, value: string | number | boolean) => {
      sharedMockStorage.set(key, String(value));
    },
    remove: (key: string) => {
      sharedMockStorage.delete(key);
    },
    clearAll: () => {
      sharedMockStorage.clear();
    },
    getAllKeys: () => Array.from(sharedMockStorage.keys()),
    contains: (key: string) => sharedMockStorage.has(key),
    getNumber: (key: string) => {
      const value = sharedMockStorage.get(key);
      return value !== undefined ? Number(value) : undefined;
    },
    getBoolean: (key: string) => {
      const value = sharedMockStorage.get(key);
      if (value === undefined) {
        return undefined;
      }
      return value === 'true';
    },
  });
  return {
    createMMKV: jest.fn((_options?: { id?: string }) => createStorage()),
    existsMMKV: jest.fn(),
    deleteMMKV: jest.fn(),
  };
});

jest.mock('react-native-worklets');

jest.mock('expo-secure-store', () => {
  const items = new Map<string, string>();
  return {
    getItem: jest.fn((key: string) => items.get(key) ?? null),
    setItem: jest.fn((key: string, value: string) => {
      items.set(key, value);
    }),
  };
});

jest.mock('expo-crypto', () => ({
  getRandomBytes: (length: number) => new Uint8Array(length).fill(171),
}));

jest.mock('@sentry/react-native', () => ({
  init: jest.fn(),
  captureException: jest.fn(),
}));

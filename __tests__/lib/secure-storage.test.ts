import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { createMMKV, deleteMMKV, existsMMKV } from 'react-native-mmkv';

import { openSecureStorage } from '@/lib/secure-storage';

const KEY = 'ab'.repeat(16);

describe('openSecureStorage', () => {
  const originalOS = Platform.OS;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(SecureStore.getItem).mockReturnValue(null);
    jest.mocked(existsMMKV).mockReturnValue(false);
  });
  afterEach(() => {
    Platform.OS = originalOS;
  });

  it('encrypts with a new key and keeps that key in the keychain', () => {
    openSecureStorage();
    expect(createMMKV).toHaveBeenCalledWith(
      expect.objectContaining({
        encryptionKey: KEY,
        encryptionType: 'AES-256',
      }),
    );
    expect(jest.mocked(SecureStore.setItem).mock.calls[0][1]).toBe(KEY);
  });

  it('uses the key it already has', () => {
    jest.mocked(SecureStore.getItem).mockReturnValue('saved');
    openSecureStorage();
    expect(createMMKV).toHaveBeenCalledWith(
      expect.objectContaining({ encryptionKey: 'saved' }),
    );
    expect(SecureStore.setItem).not.toHaveBeenCalled();
    expect(deleteMMKV).not.toHaveBeenCalled();
  });

  it('drops data whose key is lost', () => {
    jest.mocked(existsMMKV).mockReturnValue(true);
    openSecureStorage();
    expect(deleteMMKV).toHaveBeenCalledWith('secure');
  });

  it('keeps the data when iOS refuses the key for now', () => {
    Platform.OS = 'ios';
    jest.mocked(SecureStore.getItem).mockImplementation(() => {
      throw new Error('locked');
    });
    expect(openSecureStorage).toThrow('locked');
    expect(deleteMMKV).not.toHaveBeenCalled();
    expect(SecureStore.setItem).not.toHaveBeenCalled();
  });
});

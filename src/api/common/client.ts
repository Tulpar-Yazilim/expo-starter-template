import { type AxiosRequestConfig, create as createAxiosInstance } from 'axios';
import { Platform } from 'react-native';

import { Env } from '@/lib/env';

/**
 * iOS writes requests and answers to an unencrypted cache file, the password
 * and tokens of a sign-in included. Browsers would need CORS set up for this.
 */
export const noStore: Record<string, string> =
  Platform.OS === 'ios' ? { 'Cache-Control': 'no-store' } : {};

/**
 * On web the session is an httpOnly cookie. Phones send the token themselves,
 * and would save cookies in a file that isn't encrypted.
 */
export const usesCookies = Platform.OS === 'web';

export const client = createAxiosInstance({
  baseURL: Env.API_URL,
  headers: noStore,
  withCredentials: usesCookies,
  // Give a large upload its own, longer timeout
  timeout: 30_000,
});

export const clientInstance = async <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  const mergedConfig = { ...config, ...options };
  return client({ ...mergedConfig }).then((response) => response.data);
};

export default clientInstance;

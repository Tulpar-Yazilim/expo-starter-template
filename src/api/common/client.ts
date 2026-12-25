import { type AxiosRequestConfig, create as createAxiosInstance } from 'axios';
import { Platform } from 'react-native';

import { Env } from '@/lib/env';

/**
 * iOS writes requests and answers to an unencrypted cache file, the password
 * and tokens of a sign-in included. Browsers would need CORS set up for this.
 */
export const noStore: Record<string, string> =
  Platform.OS === 'ios' ? { 'Cache-Control': 'no-store' } : {};

export const client = createAxiosInstance({
  baseURL: Env.API_URL,
  headers: noStore,
  timeout: 10 * 60 * 1000, // 10 minutes × 60 seconds × 1000 ms = 600.000 ms
});

export const clientInstance = async <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  const mergedConfig = { ...config, ...options };
  return client({ ...mergedConfig }).then((response) => response.data);
};

export default clientInstance;

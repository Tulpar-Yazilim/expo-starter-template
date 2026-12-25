import { type AxiosError, CanceledError } from 'axios';

import { useAppStore, useAuth } from '@/lib';

import { client } from './client';
import AxiosResponseInterceptorErrorCallback from './interceptor-error-callback';
import {
  canRefresh,
  refreshSession,
  renewIfExpiring,
  type RetriableConfig,
} from './token-refresh';
import { toCamelCase, toSnakeCase } from './utils';

const AUTHORIZATION_HEADER = 'Authorization';
const ACCEPT_LANGUAGE = 'Accept-Language';
const CONTENT_TYPE = 'Content-Type';
const MULTIPART_FORM_DATA = 'multipart/form-data';

export default function interceptors() {
  // Fast Refresh runs this again; a second set would handle everything twice
  client.interceptors.request.clear();
  client.interceptors.response.clear();

  client.interceptors.request.use(async (config: RetriableConfig) => {
    config.session ??= useAuth.getState().session;
    await renewIfExpiring();
    const { token, session } = useAuth.getState();
    if (config.session !== session) {
      throw new CanceledError('Signed out');
    }

    const { headers, data } = config;

    if (headers && headers[CONTENT_TYPE] !== MULTIPART_FORM_DATA && data) {
      config.data = toSnakeCase(config.data);
    }

    config.headers[ACCEPT_LANGUAGE] = useAppStore.getState().language;

    // Undefined also takes the old token off a request that is sent again
    config.headers[AUTHORIZATION_HEADER] = token?.accessToken
      ? `Bearer ${token.accessToken}`
      : undefined;

    return config;
  });

  client.interceptors.response.use(
    (response) => {
      response.data = toCamelCase(response.data);
      return response;
    },
    async (error: AxiosError) => {
      const request = error.config as RetriableConfig | undefined;

      // An answer to a user who has signed out says nothing about the current one
      if (request && request.session !== useAuth.getState().session) {
        return Promise.reject(error);
      }

      if (canRefresh(error.response?.status, request)) {
        const outcome = await refreshSession();
        if (outcome === 'renewed') {
          request.isRetry = true;
          return client(request);
        }
        // The session may be fine, so only this request fails
        if (outcome === 'unavailable') {
          return Promise.reject(error);
        }
      }

      AxiosResponseInterceptorErrorCallback(error);
      return Promise.reject(error);
    },
  );
}

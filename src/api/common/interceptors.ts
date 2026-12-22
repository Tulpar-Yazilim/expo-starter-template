import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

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

  client.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      await renewIfExpiring();
      const token = useAuth.getState().token;

      const { headers, data } = config;

      if (headers && headers[CONTENT_TYPE] !== MULTIPART_FORM_DATA && data) {
        config.data = toSnakeCase(config.data);
      }

      config.headers[ACCEPT_LANGUAGE] = useAppStore.getState().language;

      if (token) {
        const { accessToken } = token;
        config.headers[AUTHORIZATION_HEADER] = `Bearer ${accessToken}`;
      }

      return config;
    },
  );

  client.interceptors.response.use(
    (response) => {
      response.data = toCamelCase(response.data);
      return response;
    },
    async (error: AxiosError) => {
      const request = error.config as RetriableConfig | undefined;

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

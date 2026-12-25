import { onlineManager } from '@tanstack/react-query';
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';

import { performSignOut, signIn, signOut, useAuth } from '@/lib';
import { secureStateStorage } from '@/lib/secure-storage';

jest.mock('@dev-plugins/react-query', () => ({
  useReactQueryDevTools: jest.fn(),
}));

// The API client looks at the platform when it loads, so it loads after this
Platform.OS = 'web';
const { client } = require('@/api/common/client');
const interceptors = require('@/api/common/interceptors').default;
const { refreshClient } = require('@/api/common/token-refresh');

const sent: Array<[string | undefined, unknown]> = [];

/** Answers with these statuses in turn, then with 200, and never with a body. */
const answer =
  (...statuses: Array<number>) =>
  async (config: InternalAxiosRequestConfig) => {
    sent.push([config.url, config.headers.Authorization]);
    const status = statuses.shift() ?? 200;
    const response = { config, status, data: '', statusText: '', headers: {} };
    if (status >= 400) {
      throw new AxiosError('failed', undefined, config, {}, response);
    }
    return response;
  };

describe('a session on web', () => {
  beforeEach(() => {
    interceptors();
    client.defaults.adapter = answer();
    refreshClient.defaults.adapter = answer();
    useAuth.setState({ token: {} });
    sent.length = 0;
  });

  it('sends cookies and saves no token', () => {
    expect(client.defaults.withCredentials).toBe(true);
    expect(refreshClient.defaults.withCredentials).toBe(true);
    signIn({ accessToken: 'secret-a', refreshToken: 'secret-r' });
    const saved = String(secureStateStorage.getItem('auth-store'));
    expect(JSON.parse(saved).state).toEqual({ token: {} });
  });

  it('renews with the cookie alone, and drops the old token', async () => {
    signIn({ accessToken: 'old' });
    client.defaults.adapter = answer(401);
    await client('/a');
    expect(sent).toEqual([
      ['/a', 'Bearer old'],
      ['/auth/refresh', undefined],
      ['/a', undefined],
    ]);
    expect(useAuth.getState().token).toBeDefined();
  });

  it('signs out when the API refuses the cookie', async () => {
    client.defaults.adapter = answer(401);
    refreshClient.defaults.adapter = answer(401);
    await expect(client('/a')).rejects.toThrow();
    expect(useAuth.getState().token).toBeUndefined();
  });

  it('has the API clear the cookies on sign-out, once', async () => {
    performSignOut();
    performSignOut();
    await new Promise(setImmediate);
    expect(sent).toEqual([['/auth/logout', undefined]]);
  });

  it('tries the sign-out again when the API could not be reached', async () => {
    const reconnect = async (): Promise<void> => {
      onlineManager.setOnline(false);
      onlineManager.setOnline(true);
      await new Promise(setImmediate);
    };
    refreshClient.defaults.adapter = answer(503);
    performSignOut();
    await new Promise(setImmediate);
    await reconnect();
    expect(sent).toHaveLength(2);
    // Done, so not again
    await reconnect();
    expect(sent).toHaveLength(2);
  });

  it('does not end the session of the next user', async () => {
    refreshClient.defaults.adapter = answer(503);
    performSignOut();
    await new Promise(setImmediate);
    signIn({});
    onlineManager.setOnline(false);
    onlineManager.setOnline(true);
    expect(sent).toHaveLength(1);
  });

  it('asks before signing out, though web has no Alert', () => {
    const confirm = jest.fn(() => false);
    Object.assign(window, { confirm });
    signOut();
    expect(useAuth.getState().token).toBeDefined();
    confirm.mockReturnValue(true);
    signOut();
    expect(useAuth.getState().token).toBeUndefined();
  });
});

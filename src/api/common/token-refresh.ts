import { onlineManager } from '@tanstack/react-query';
import {
  create as createAxiosInstance,
  type InternalAxiosRequestConfig,
  isAxiosError,
} from 'axios';

import { useAuth } from '@/lib';
import { reportError } from '@/lib/crash-reporting';
import { Env } from '@/lib/env';
import { storage } from '@/lib/storage';

import { noStore, usesCookies } from './client';
import { toCamelCase } from './utils';

// Adapt these to your API.
const REFRESH_PATH = '/auth/refresh';
/** Only called on web, to have the API clear its cookies. */
const LOGOUT_PATH = '/auth/logout';
const REFUSED_STATUSES = [400, 401, 403];

const LOGOUT_PENDING = 'logout-pending';

/** Renewed this long before it runs out, so no request leaves with a dying token. */
const RENEW_MARGIN_MS = 60_000;

/**
 * Only "rejected" (the API refused the refresh token) means the session is
 * over. Being offline, a timeout or a server error says nothing about it.
 */
type RefreshOutcome = 'renewed' | 'rejected' | 'unavailable';

export type RetriableConfig = InternalAxiosRequestConfig & {
  /** Set on the request sent again after a refresh, so it can't loop. */
  isRetry?: boolean;
  /** The session the request was made in. */
  session?: number;
};

// Its own client: a refused refresh must not trigger another refresh.
export const refreshClient = createAxiosInstance({
  baseURL: Env.API_URL,
  headers: noStore,
  withCredentials: usesCookies,
  timeout: 30_000,
});

/**
 * Scripts can't remove an httpOnly cookie, so signing out needs the API. When
 * that fails the cookie still works, so it's tried again until it succeeds.
 */
function endWebSession(): void {
  if (storage.getBoolean(LOGOUT_PENDING) && !useAuth.getState().token) {
    refreshClient
      .post(LOGOUT_PATH)
      .then(() => storage.remove(LOGOUT_PENDING))
      .catch(reportError);
  }
}

if (usesCookies) {
  useAuth.subscribe((state, previous) => {
    if (state.token) {
      // A new session has replaced the old cookies
      storage.remove(LOGOUT_PENDING);
    } else if (previous.token) {
      storage.set(LOGOUT_PENDING, true);
      endWebSession();
    }
  });
  onlineManager.subscribe((isOnline) => {
    if (isOnline) {
      endWebSession();
    }
  });
  endWebSession();
}

async function renew(): Promise<RefreshOutcome> {
  const { token, session } = useAuth.getState();
  const refreshToken = token?.refreshToken;
  if (!refreshToken && !usesCookies) {
    return 'rejected';
  }
  try {
    const response = await refreshClient.post(REFRESH_PATH, { refreshToken });
    // Signed out in the meantime
    if (useAuth.getState().session !== session) {
      return 'unavailable';
    }
    const next = toCamelCase(response.data);
    // With cookies the API may answer without a body
    if (typeof next?.accessToken !== 'string' && !usesCookies) {
      return 'rejected';
    }
    useAuth.getState().signIn({
      accessToken: next?.accessToken,
      refreshToken: next?.refreshToken ?? refreshToken,
      expireDate: next?.expireDate,
    });
    return 'renewed';
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    return status && REFUSED_STATUSES.includes(status)
      ? 'rejected'
      : 'unavailable';
  }
}

let inflight: Promise<RefreshOutcome> | null = null;

/** Requests that fail together share one refresh, as a refresh token may work only once. */
export function refreshSession(): Promise<RefreshOutcome> {
  inflight ??= renew().finally(() => {
    inflight = null;
  });
  return inflight;
}

/** Renews a token that is about to run out, when the API said when that is. */
export async function renewIfExpiring(): Promise<void> {
  const token = useAuth.getState().token;
  const expiresAt = token?.expireDate ? Date.parse(token.expireDate) : NaN;
  if (token?.refreshToken && expiresAt - Date.now() <= RENEW_MARGIN_MS) {
    await refreshSession();
  }
}

export function canRefresh(
  status: number | undefined,
  request: RetriableConfig | undefined,
): request is RetriableConfig {
  const { token } = useAuth.getState();
  return (
    status === 401 &&
    Boolean(request && !request.isRetry) &&
    Boolean(usesCookies ? token : token?.refreshToken)
  );
}

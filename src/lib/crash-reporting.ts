import * as Sentry from '@sentry/react-native';

import { Env } from '@/lib/env';

/** Off until `SENTRY_DSN` is set. */
export function initCrashReporting(): void {
  if (Env.SENTRY_DSN) {
    Sentry.init({ dsn: Env.SENTRY_DSN, environment: Env.APP_ENV });
  }
}

/** For errors that are caught, and so don't reach the crash handler. */
export function reportError(error: unknown): void {
  Sentry.captureException(error);
}

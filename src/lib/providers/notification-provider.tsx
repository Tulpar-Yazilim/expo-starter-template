import * as Notifications from 'expo-notifications';
import { type Href, useRouter } from 'expo-router';
import type React from 'react';
import { type ReactNode, useEffect } from 'react';
import { Platform } from 'react-native';

import { reportError } from '@/lib/crash-reporting';
import {
  configureNotificationHandler,
  registerForPushNotifications,
} from '@/lib/notifications';
import { isAppRoute } from '@/lib/notifications/app-route';

import { useAuthProvider } from './auth-provider';

function PushNotifications(): null {
  const router = useRouter();
  const { isAuthenticated, ready } = useAuthProvider();
  const isSignedIn = ready && isAuthenticated;
  // Also has the tap that started the app
  const response = Notifications.useLastNotificationResponse();

  useEffect(configureNotificationHandler, []);

  // Not at the first start: people refuse before they know the app
  useEffect(() => {
    if (isSignedIn) {
      registerForPushNotifications().catch(reportError);
    }
  }, [isSignedIn]);

  useEffect(() => {
    if (!isSignedIn || !response) {
      return;
    }
    Notifications.clearLastNotificationResponse();
    const route = response.notification.request.content.data?.route;
    if (isAppRoute(route)) {
      router.push(route as Href);
    }
  }, [isSignedIn, response, router]);

  return null;
}

export function NotificationProvider({
  children,
}: {
  children: ReactNode;
}): React.ReactElement {
  return (
    <>
      {children}
      {/* After the screens, so they are there to navigate to. Web has no push. */}
      {Platform.OS === 'web' ? null : <PushNotifications />}
    </>
  );
}

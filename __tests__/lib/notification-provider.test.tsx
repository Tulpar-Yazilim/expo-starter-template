import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';

import { useAuthProvider } from '@/lib/providers/auth-provider';
import { NotificationProvider } from '@/lib/providers/notification-provider';
import { render, waitFor } from '@/lib/test-utils';

jest.mock('expo-device', () => ({ isDevice: true }));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { MAX: 5 },
  clearLastNotificationResponse: jest.fn(),
  getDevicePushTokenAsync: jest.fn(async () => ({ data: 'token' })),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  setNotificationChannelAsync: jest.fn(),
  setNotificationHandler: jest.fn(),
  useLastNotificationResponse: jest.fn(),
}));
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: jest.fn(),
}));
jest.mock('@/lib/providers/auth-provider', () => ({
  ...jest.requireActual('@/lib/providers/auth-provider'),
  useAuthProvider: jest.fn(),
}));

const push = jest.fn();

function open(isAuthenticated: boolean): ReturnType<typeof render> {
  jest
    .mocked(useAuthProvider)
    .mockReturnValue({ isAuthenticated, loading: false, ready: true });
  return render(<NotificationProvider>{null}</NotificationProvider>);
}

const permission = (granted: boolean, canAskAgain: boolean): void => {
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValue({
    granted,
    canAskAgain,
    status: granted ? 'granted' : 'denied',
  } as Notifications.NotificationPermissionsStatus);
};

const tapped = (route: string): void => {
  jest.mocked(Notifications.useLastNotificationResponse).mockReturnValue({
    notification: { request: { content: { data: { route } } } },
  } as unknown as Notifications.NotificationResponse);
};

describe('NotificationProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useRouter).mockReturnValue({ push } as never);
    jest
      .mocked(Notifications.useLastNotificationResponse)
      .mockReturnValue(null);
    permission(false, true);
  });

  it('asks for the permission after signing in, not before', async () => {
    await open(false);
    expect(Notifications.getPermissionsAsync).not.toHaveBeenCalled();
    await open(true);
    await waitFor(() =>
      expect(Notifications.getDevicePushTokenAsync).toHaveBeenCalled(),
    );
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('does not ask again once refused for good', async () => {
    permission(false, false);
    await open(true);
    await waitFor(() =>
      expect(Notifications.getPermissionsAsync).toHaveBeenCalled(),
    );
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(Notifications.getDevicePushTokenAsync).not.toHaveBeenCalled();
  });

  it('opens the screen of a tapped notification once signed in', async () => {
    tapped('/feed/1');
    await open(false);
    expect(push).not.toHaveBeenCalled();
    await open(true);
    expect(push).toHaveBeenCalledWith('/feed/1');
    expect(Notifications.clearLastNotificationResponse).toHaveBeenCalled();
  });

  it('ignores an address outside the app', async () => {
    tapped('https://evil.test');
    await open(true);
    expect(push).not.toHaveBeenCalled();
  });
});

import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { translate } from '../i18n';

// TODO: Send the token to your API, which needs it to reach this phone. Remove
// it there on sign-out, or the next user gets this user's notifications.
async function savePushToken(_token: string): Promise<void> {}

/**
 * Asks until the system stops allowing it: iOS after once, Android after twice.
 * Android needs Firebase (google-services.json) to give a token.
 */
export async function registerForPushNotifications(): Promise<void> {
  if (!Device.isDevice || Platform.OS === 'web') {
    return;
  }

  // Android 13 only shows its prompt once a channel exists
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: translate('settings.general'),
      importance: AndroidImportance.MAX,
    });
  }

  // Not status: Android says "denied" before it has ever asked
  let { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  if (!granted && canAskAgain) {
    ({ granted } = await Notifications.requestPermissionsAsync());
  }
  if (granted) {
    const token = await Notifications.getDevicePushTokenAsync();
    await savePushToken(token.data);
  }
}

export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

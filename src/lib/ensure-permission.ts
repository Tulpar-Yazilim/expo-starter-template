import { Alert, Linking } from 'react-native';

import { translate } from './i18n/utils';

type Permission = { granted: boolean; canAskAgain: boolean };

/**
 * Asks for a permission and explains why it's needed when refused. Once the
 * system no longer shows its own prompt, the alert leads to the settings.
 *
 * ensurePermission(Camera.requestCameraPermissionsAsync, translate('...'))
 */
export async function ensurePermission(
  request: () => Promise<Permission>,
  deniedMessage: string,
): Promise<boolean> {
  const { granted, canAskAgain } = await request();
  if (granted) {
    return true;
  }
  if (canAskAgain) {
    Alert.alert(deniedMessage);
    return false;
  }
  Alert.alert(deniedMessage, undefined, [
    { text: translate('common.cancel'), style: 'cancel' },
    {
      text: translate('common.openSettings'),
      onPress: () => void Linking.openSettings(),
    },
  ]);
  return false;
}

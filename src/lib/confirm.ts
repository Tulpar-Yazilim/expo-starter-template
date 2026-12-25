import { Alert, Platform } from 'react-native';

type Confirmation = {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onConfirm: () => void;
};

/** Asks before something that can't be undone. */
export function confirmDestructive(options: Confirmation): void {
  const { title, message, cancelLabel, confirmLabel, onConfirm } = options;

  // Alert does nothing on web
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }
  Alert.alert(title, message, [
    { text: cancelLabel, style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

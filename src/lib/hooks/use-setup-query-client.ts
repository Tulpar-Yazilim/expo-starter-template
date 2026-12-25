import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';

/** Tells React Query when the app is in use and online. */
export function useSetupReactQueryLifecycle(): void {
  useEffect(() => {
    const appState = AppState.addEventListener('change', (status) => {
      focusManager.setFocused(status === 'active');
    });
    const stopNetInfo = NetInfo.addEventListener((state) => {
      // Both are null until the first check is done, which isn't offline
      onlineManager.setOnline(
        state.isConnected !== false && state.isInternetReachable !== false,
      );
    });

    return () => {
      appState.remove();
      stopNetInfo();
    };
  }, []);
}

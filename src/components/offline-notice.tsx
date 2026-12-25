import { onlineManager } from '@tanstack/react-query';
import type React from 'react';
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text, View } from '@/components/ui';

const TAB_BAR_HEIGHT = 49;

const isOnline = (): boolean => onlineManager.isOnline();

/** Requests wait while the phone is offline; this says why nothing happens. */
export function OfflineNotice(): React.ReactElement | null {
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  const online = useSyncExternalStore(
    onlineManager.subscribe,
    isOnline,
    isOnline,
  );

  return online ? null : (
    <View
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="absolute inset-x-0 items-center p-4"
      style={{ bottom: bottom + TAB_BAR_HEIGHT }}
    >
      <Text className="overflow-hidden rounded-full bg-charcoal-800 px-4 py-2 text-sm text-white dark:bg-charcoal-100 dark:text-charcoal-900">
        {t('common.offline')}
      </Text>
    </View>
  );
}

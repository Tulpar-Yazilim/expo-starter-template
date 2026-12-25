import { type ErrorBoundaryProps } from 'expo-router';
import type React from 'react';
import { useEffect } from 'react';

import { RichEmptyState, View } from '@/components/ui';
import { reportError } from '@/lib/crash-reporting';
import { translate } from '@/lib/i18n';

/** What a route shows when it throws while rendering, in the user's language. */
export function ErrorBoundary({
  error,
  retry,
}: ErrorBoundaryProps): React.ReactElement {
  useEffect(() => reportError(error), [error]);

  return (
    <View className="flex-1 justify-center bg-white dark:bg-charcoal-950">
      <RichEmptyState
        icon="warning-outline"
        title={translate('common.error')}
        message={translate('common.errorOccurred')}
        primaryAction={{
          label: translate('common.retry'),
          onPress: () => void retry(),
        }}
      />
    </View>
  );
}

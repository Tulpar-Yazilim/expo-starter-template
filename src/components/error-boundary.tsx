import { type ErrorBoundaryProps } from 'expo-router';
import type React from 'react';

import { RichEmptyState, View } from '@/components/ui';
import { translate } from '@/lib/i18n';

/**
 * What a route shows when it throws while rendering, in the user's language.
 * Report `error` to your crash reporting service from here.
 */
export function ErrorBoundary({
  retry,
}: ErrorBoundaryProps): React.ReactElement {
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

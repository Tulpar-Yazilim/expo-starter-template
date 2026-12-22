import type React from 'react';

import { RichEmptyState } from '@/components/ui';
import { translate } from '@/lib/i18n';

type LoadErrorProps = { onRetry: () => void };

/** What a screen shows when its data failed to load, never "empty" or "not found". */
export function LoadError({ onRetry }: LoadErrorProps): React.ReactElement {
  return (
    <RichEmptyState
      icon="cloud-offline-outline"
      title={translate('common.error')}
      message={translate('common.loadingError')}
      primaryAction={{ label: translate('common.retry'), onPress: onRetry }}
    />
  );
}

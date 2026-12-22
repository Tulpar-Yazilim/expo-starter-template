import { useState } from 'react';

type PullToRefresh = { refreshing: boolean; onRefresh: () => void };

/** The spinner shows for the pull only, not for React Query's own refetches. */
export function usePullToRefresh(
  refresh: () => Promise<unknown>,
): PullToRefresh {
  const [refreshing, setRefreshing] = useState(false);

  return {
    refreshing,
    onRefresh: () => {
      setRefreshing(true);
      refresh()
        .catch(() => undefined)
        .finally(() => setRefreshing(false));
    },
  };
}

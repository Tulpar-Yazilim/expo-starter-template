import type React from 'react';

import { Button } from '@/components/ui';

type LoadMoreProps = {
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
};

/** The button under a paged list; gone once the last page is in. */
export function LoadMore({
  hasMore,
  isLoadingMore,
  onLoadMore,
}: LoadMoreProps): React.ReactElement | null {
  return hasMore ? (
    <Button
      variant="outline"
      loading={isLoadingMore}
      label="common.loadMore"
      onPress={onLoadMore}
    />
  ) : null;
}

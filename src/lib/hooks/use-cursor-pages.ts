import { type QueryKey, useInfiniteQuery } from '@tanstack/react-query';

export type CursorPage<T> = { items: Array<T>; nextCursor?: string | null };

export type CursorPages<T> = {
  items: Array<T>;
  isLoading: boolean;
  isError: boolean;
  refetch: () => Promise<unknown>;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
};

/** A list the API sends in pages, each with a cursor to the next. */
export function useCursorPages<T>(
  queryKey: QueryKey,
  fetchPage: (cursor: string | undefined) => Promise<CursorPage<T>>,
): CursorPages<T> {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  return {
    items: query.data?.pages.flatMap((page) => page.items) ?? [],
    // Not isLoading, which is false while a first load waits for a connection
    isLoading: query.isPending,
    isError: query.isError,
    refetch: query.refetch,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    onLoadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) {
        void query.fetchNextPage();
      }
    },
  };
}

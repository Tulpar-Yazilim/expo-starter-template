import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type React from 'react';

import { useCursorPages } from '@/lib/hooks/use-cursor-pages';

it('loads pages until there is no next cursor', async () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity } },
  });
  const fetchPage = jest.fn(async (cursor?: string) =>
    cursor ? { items: [3] } : { items: [1, 2], nextCursor: 'c1' },
  );
  const { result } = await renderHook(
    () => useCursorPages(['numbers'], fetchPage),
    {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      ),
    },
  );
  await waitFor(() => expect(result.current.items).toEqual([1, 2]));
  expect(result.current.hasMore).toBe(true);

  await act(async () => result.current.onLoadMore());
  await waitFor(() => expect(result.current.items).toEqual([1, 2, 3]));
  expect(fetchPage).toHaveBeenLastCalledWith('c1');
  expect(result.current.hasMore).toBe(false);
});

it('is loading, not empty, while the first page waits for a connection', async () => {
  onlineManager.setOnline(false);
  const queryClient = new QueryClient();
  const { result } = await renderHook(
    () => useCursorPages(['offline'], async () => ({ items: [1] })),
    {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      ),
    },
  );
  expect(result.current.isLoading).toBe(true);

  await act(async () => onlineManager.setOnline(true));
  await waitFor(() => expect(result.current.items).toEqual([1]));
  queryClient.clear();
});

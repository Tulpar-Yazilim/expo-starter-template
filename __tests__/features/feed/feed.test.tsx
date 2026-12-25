import { QueryClientProvider } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type React from 'react';

import { client } from '@/api/common';
import { AddPostScreen } from '@/features/feed/components/add-post-screen';
import { FeedScreen } from '@/features/feed/components/feed-screen';
import { PostScreen } from '@/features/feed/components/post-screen';
import { type Post } from '@/features/feed/types';
import { queryClient } from '@/lib/providers/api-provider';
import { fireEvent, render, screen, waitFor } from '@/lib/test-utils';

jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  Link: ({ children }: { children: React.ReactNode }) => children,
  useLocalSearchParams: jest.fn(),
  useRouter: jest.fn(),
}));

// Needs a navigator around it
jest.mock('@/components/ui/focus-aware-status-bar', () => ({
  FocusAwareStatusBar: () => null,
}));

const router = { back: jest.fn(), push: jest.fn() };
const post = (id: number): Post => ({
  id,
  title: `Post ${id}`,
  body: 'Text',
  tags: ['news'],
});

const open = (screenElement: React.ReactElement): ReturnType<typeof render> =>
  render(
    <QueryClientProvider client={queryClient}>
      {screenElement}
    </QueryClientProvider>,
  );

describe('feed', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.mocked(useRouter).mockReturnValue(router as never);
    router.back.mockClear();
    queryClient.clear();
    queryClient.setDefaultOptions({ queries: { retry: false } });
  });
  afterAll(() => queryClient.clear());

  it('loads the next page from where the last one ended', async () => {
    const get = jest
      .spyOn(client, 'get')
      .mockResolvedValueOnce({ data: { posts: [post(1), post(2)], total: 3 } })
      .mockResolvedValueOnce({ data: { posts: [post(3)], total: 3 } });
    await open(<FeedScreen />);
    await fireEvent.press(await screen.findByText('Load more'));
    expect(await screen.findByText('Post 3')).toBeOnTheScreen();
    expect(screen.getByText('Post 1')).toBeOnTheScreen();
    expect(get).toHaveBeenLastCalledWith('/posts', {
      params: { limit: 20, skip: '2' },
    });
    expect(screen.queryByText('Load more')).toBeNull();
  });

  it('tells a failed load from an empty list', async () => {
    jest
      .spyOn(client, 'get')
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce({ data: { posts: [], total: 0 } });
    await open(<FeedScreen />);
    await fireEvent.press(await screen.findByText('Try again'));
    expect(await screen.findByText('No posts yet')).toBeOnTheScreen();
  });

  it('shows a post, and keeps its id from changing the path', async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: '../users/1' });
    const get = jest.spyOn(client, 'get').mockResolvedValue({ data: post(1) });
    await open(<PostScreen />);
    expect(await screen.findByText('Post 1')).toBeOnTheScreen();
    expect(get).toHaveBeenCalledWith('/posts/..%2Fusers%2F1');
  });

  it('sends a new post once the form is valid', async () => {
    const send = jest
      .spyOn(client, 'post')
      .mockResolvedValue({ data: post(9) });
    await open(<AddPostScreen />);
    await fireEvent.press(screen.getByTestId('add-post-button'));
    expect(await screen.findByText('Title is required')).toBeOnTheScreen();
    expect(send).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByTestId('post-title-input'), ' Hi ');
    await fireEvent.changeText(screen.getByTestId('post-body-input'), 'There');
    await fireEvent.press(screen.getByTestId('add-post-button'));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    // Text, so the client can't rename userId
    expect(JSON.parse(String(send.mock.calls[0][1]))).toEqual({
      title: 'Hi',
      body: 'There',
      userId: 1,
    });
  });
});

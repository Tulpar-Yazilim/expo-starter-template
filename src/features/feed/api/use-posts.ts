import { client } from '@/api/common';
import { type CursorPage, type CursorPages, useCursorPages } from '@/lib';

import { type Post } from '../types';

const PAGE_SIZE = 20;

export const POSTS_KEY = ['posts'];

type PostsResponse = { posts: Array<Post>; total: number };

// The demo API counts what to skip; an API with cursors sends the next one
const getPosts = async (cursor = '0'): Promise<CursorPage<Post>> => {
  const { data } = await client.get<PostsResponse>('/posts', {
    params: { limit: PAGE_SIZE, skip: cursor },
  });
  const next = Number(cursor) + data.posts.length;
  const hasMore = data.posts.length > 0 && next < data.total;
  return { items: data.posts, nextCursor: hasMore ? String(next) : null };
};

export const usePosts = (): CursorPages<Post> =>
  useCursorPages(POSTS_KEY, getPosts);

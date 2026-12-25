import { createQuery } from 'react-query-kit';

import { client } from '@/api/common';

import { type Post } from '../types';

type Variables = { id: string };

// The id can come from a deep link, so it must not change the path
const getPost = async ({ id }: Variables): Promise<Post> => {
  const { data } = await client.get<Post>(`/posts/${encodeURIComponent(id)}`);
  return data;
};

export const usePost = createQuery<Post, Variables>({
  queryKey: ['post'],
  fetcher: getPost,
});

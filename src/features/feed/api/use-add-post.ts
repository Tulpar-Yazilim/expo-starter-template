import { createMutation } from 'react-query-kit';

import { client } from '@/api/common';

import { type Post } from '../types';

type Variables = Pick<Post, 'title' | 'body'>;

// The demo API wants an author and doesn't keep the post. A real one knows the
// author from the token, and the new post is in the list after the refetch.
const DEMO_USER_ID = 1;

const addPost = async (variables: Variables): Promise<Post> => {
  // As text, or the client would send userId as user_id. With your own API,
  // pass the object.
  const { data } = await client.post<Post>(
    '/posts/add',
    JSON.stringify({ ...variables, userId: DEMO_USER_ID }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  return data;
};

export const useAddPost = createMutation<Post, Variables>({
  mutationFn: addPost,
});

import { createMutation, createQuery } from 'react-query-kit';

import { client } from '@/api/common';

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
};

const getUser = async (): Promise<User> => {
  const { data } = await client.get<User>('/auth/me');
  return data;
};

const deleteUser = async (id: User['id']): Promise<void> => {
  await client.delete(`/users/${id}`);
};

export const useUser = createQuery<User>({
  queryKey: ['user'],
  fetcher: getUser,
});

export const useDeleteUser = createMutation<void, User['id']>({
  mutationFn: deleteUser,
});

import { createMutation } from 'react-query-kit';

import { client, usesCookies } from '@/api/common';
import { signIn } from '@/lib';

type Variables = {
  username: string;
  password: string;
  expiresInMins?: number;
};

type Response = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  accessToken: string;
  refreshToken: string;
  expireDate?: string;
};

const login = async (variables: Variables) => {
  const { data } = await client({
    url: '/auth/login',
    method: 'POST',
    data: {
      ...variables,
    },
  });
  // With cookies the API may send no tokens
  if (data?.accessToken || usesCookies) {
    signIn({
      accessToken: data?.accessToken,
      refreshToken: data?.refreshToken,
      expireDate: data?.expireDate,
    });
  }
  return data;
};

export const useLogin = createMutation<Response, Variables>({
  mutationFn: (variables) => login(variables),
});

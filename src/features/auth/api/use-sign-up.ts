import { createMutation } from 'react-query-kit';

import { client } from '@/api/common';

type Variables = {
  email: string;
  name: string;
  password: string;
  passwordConfirmation: string;
};

type Response = {
  id: number;
  email: string;
};

// The demo API answers like a real one, but doesn't keep the user
const signUp = async (variables: Variables): Promise<Response> => {
  const { data } = await client.post<Response>('/users/add', variables);
  return data;
};

export const useSignUp = createMutation<Response, Variables>({
  mutationFn: (variables) => signUp(variables),
});

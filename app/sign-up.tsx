import React from 'react';
import { showMessage } from 'react-native-flash-message';

import { FocusAwareStatusBar } from '@/components/ui';
import { useSignUp } from '@/features/auth/api/use-sign-up';
import type { SignUpFormProps } from '@/features/auth/components/sign-up-form';
import { SignUpForm } from '@/features/auth/components/sign-up-form';
import { errorDescription, translate } from '@/lib';

export default function SignIn() {
  const { mutate: signUp, isPending } = useSignUp({
    onError: (error) =>
      showMessage({
        message: errorDescription(error) ?? translate('common.errorOccurred'),
        type: 'danger',
      }),
  });

  const onSubmit: SignUpFormProps['onSubmit'] = (data) => {
    signUp(data);
  };

  return (
    <>
      <FocusAwareStatusBar />
      <SignUpForm onSubmit={onSubmit} isPending={isPending} />
    </>
  );
}

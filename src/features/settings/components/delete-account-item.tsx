import type React from 'react';
import { Alert } from 'react-native';
import { showMessage } from 'react-native-flash-message';

import { errorDescription, performSignOut, translate } from '@/lib';

import { useDeleteUser, useUser } from '../api/use-user';
import { Item } from './item';

type DeleteAccountItemProps = { icon?: React.ReactNode };

/** The App Store requires this in apps where people can create an account. */
export const DeleteAccountItem = ({
  icon,
}: DeleteAccountItemProps): React.ReactElement | null => {
  const { data: user } = useUser();
  const { mutate: deleteUser, isPending } = useDeleteUser({
    onSuccess: () => {
      performSignOut();
      showMessage({
        message: translate('settings.deleteAccount.success'),
        type: 'success',
      });
    },
    onError: (error) =>
      showMessage({
        message: errorDescription(error) ?? translate('common.errorOccurred'),
        type: 'danger',
      }),
  });

  if (!user) {
    return null;
  }

  const confirmDelete = (): void => {
    Alert.alert(
      translate('settings.deleteAccount.confirmTitle'),
      translate('settings.deleteAccount.confirmMessage'),
      [
        { text: translate('settings.deleteAccount.cancel'), style: 'cancel' },
        {
          text: translate('settings.deleteAccount.delete'),
          style: 'destructive',
          onPress: () => deleteUser(user.id),
        },
      ],
    );
  };

  return (
    <Item
      text="settings.deleteAccount.title"
      icon={icon}
      onPress={isPending ? undefined : confirmDelete}
    />
  );
};

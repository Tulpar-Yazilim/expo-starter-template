import type React from 'react';
import { showMessage } from 'react-native-flash-message';

import { errorDescription, performSignOut, translate } from '@/lib';
import { confirmDestructive } from '@/lib/confirm';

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

  const confirmDelete = (): void =>
    confirmDestructive({
      title: translate('settings.deleteAccount.confirmTitle'),
      message: translate('settings.deleteAccount.confirmMessage'),
      cancelLabel: translate('settings.deleteAccount.cancel'),
      confirmLabel: translate('settings.deleteAccount.delete'),
      onConfirm: () => deleteUser(user.id),
    });

  return (
    <Item
      text="settings.deleteAccount.title"
      icon={icon}
      onPress={isPending ? undefined : confirmDelete}
    />
  );
};

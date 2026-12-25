import { QueryClientProvider } from '@tanstack/react-query';
import { Alert } from 'react-native';

import { client } from '@/api/common';
import { DeleteAccountItem } from '@/features/settings/components/delete-account-item';
import { ProfileCard } from '@/features/settings/components/profile-card';
import { useAuth } from '@/lib';
import { queryClient } from '@/lib/providers/api-provider';
import { fireEvent, render, screen, waitFor } from '@/lib/test-utils';

const user = { id: 7, firstName: 'Ada', lastName: 'Lovelace', email: 'a@b.co' };

const open = (): ReturnType<typeof render> =>
  render(
    <QueryClientProvider client={queryClient}>
      <ProfileCard />
      <DeleteAccountItem />
    </QueryClientProvider>,
  );

/** Presses "Delete" in the confirmation. */
async function confirmDelete(): Promise<void> {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation();
  await fireEvent.press(await screen.findByText('Delete account'));
  alert.mock.calls[0][2]?.find((b) => b.style === 'destructive')?.onPress?.();
}

describe('account settings', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    queryClient.clear();
    queryClient.setDefaultOptions({ queries: { retry: false } });
    useAuth.setState({ token: { accessToken: 'a' } });
    jest.spyOn(client, 'get').mockResolvedValue({ data: user });
  });
  afterAll(() => queryClient.clear());

  it('shows who is signed in', async () => {
    await open();
    expect(await screen.findByText('Ada Lovelace')).toBeOnTheScreen();
    expect(screen.getByText('AL')).toBeOnTheScreen();
  });

  it('offers a retry when the user could not be loaded', async () => {
    jest.spyOn(client, 'get').mockRejectedValueOnce(new Error('offline'));
    await open();
    await fireEvent.press(await screen.findByText('Try again'));
    expect(await screen.findByText('Ada Lovelace')).toBeOnTheScreen();
  });

  it('signs out once the account is deleted', async () => {
    const remove = jest.spyOn(client, 'delete').mockResolvedValue({});
    await open();
    await confirmDelete();
    await waitFor(() => expect(useAuth.getState().token).toBeUndefined());
    expect(remove).toHaveBeenCalledWith('/users/7');
  });

  it('stays signed in when the account could not be deleted', async () => {
    const remove = jest
      .spyOn(client, 'delete')
      .mockRejectedValue(new Error('offline'));
    await open();
    await confirmDelete();
    await waitFor(() => expect(remove).toHaveBeenCalled());
    expect(useAuth.getState().token).toBeDefined();
  });
});

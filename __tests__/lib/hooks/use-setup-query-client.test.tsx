import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';

import { OfflineNotice } from '@/components/offline-notice';
import { useSetupReactQueryLifecycle } from '@/lib/hooks/use-setup-query-client';
import { act, render, screen } from '@/lib/test-utils';

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(),
}));
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

function App(): React.ReactElement {
  useSetupReactQueryLifecycle();
  return <OfflineNotice />;
}

it('shows the notice only while the phone is known to be offline', async () => {
  const stop = jest.fn();
  jest.mocked(NetInfo.addEventListener).mockReturnValue(stop);
  const { rerender, unmount } = await render(<App />);
  await rerender(<App />);
  expect(NetInfo.addEventListener).toHaveBeenCalledTimes(1);

  const report = (
    isConnected: boolean | null,
    isInternetReachable: boolean | null,
  ): Promise<void> =>
    act(async () =>
      jest.mocked(NetInfo.addEventListener).mock.calls[0][0]({
        isConnected,
        isInternetReachable,
      } as NetInfoState),
    );

  await report(true, null);
  expect(screen.queryByText('No internet connection')).toBeNull();
  await report(true, false);
  expect(screen.getByText('No internet connection')).toBeOnTheScreen();
  await report(true, true);
  expect(screen.queryByText('No internet connection')).toBeNull();

  await unmount();
  expect(stop).toHaveBeenCalled();
  onlineManager.setOnline(true);
});

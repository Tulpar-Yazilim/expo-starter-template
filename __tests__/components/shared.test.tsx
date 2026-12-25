import { captureException } from '@sentry/react-native';

import { ErrorBoundary } from '@/components/error-boundary';
import { LanguageSwitcher } from '@/components/language-switcher';
import { SubShell } from '@/components/sub-shell';
import { CircleBackButton, Input, RowGroup, Text } from '@/components/ui';
import { useAppStore } from '@/lib';
import { fireEvent, render, screen } from '@/lib/test-utils';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: () => ({ back: mockBack }),
  useIsFocused: () => true,
}));

it('CircleBackButton has a name and goes back', async () => {
  await render(<CircleBackButton />);
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(mockBack).toHaveBeenCalled();
});

it('SubShell shows its title, body and footer', async () => {
  await render(
    <SubShell title="Profile" footer={<Text>Save</Text>}>
      <Text>Body</Text>
    </SubShell>,
  );
  expect(screen.getByRole('header', { name: 'Profile' })).toBeOnTheScreen();
  expect(screen.getByText('Body')).toBeOnTheScreen();
  expect(screen.getByText('Save')).toBeOnTheScreen();
});

it('RowGroup rows are buttons only when they do something', async () => {
  const onPress = jest.fn();
  await render(
    <RowGroup
      items={[
        { label: 'Plan', value: 'Free' },
        { label: 'Upgrade', onPress },
      ]}
    />,
  );
  expect(screen.getByLabelText('Plan, Free')).toBeOnTheScreen();
  expect(screen.getAllByRole('button')).toHaveLength(1);
  await fireEvent.press(screen.getByRole('button', { name: 'Upgrade' }));
  expect(onPress).toHaveBeenCalled();
});

it('ErrorBoundary reports the error and offers a retry', async () => {
  const retry = jest.fn().mockResolvedValue(undefined);
  const error = new Error('x');
  await render(<ErrorBoundary error={error} retry={retry} />);
  expect(captureException).toHaveBeenCalledWith(error);
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalled();
});

it('LanguageSwitcher names each language in its own words', async () => {
  useAppStore.setState({ language: 'en' });
  await render(<LanguageSwitcher />);
  await fireEvent.press(screen.getByTestId('language-switcher'));
  await fireEvent.press(screen.getByText('Türkçe'));
  expect(useAppStore.getState().language).toBe('tr');
});

it('a multiline Input grows with its number of lines', async () => {
  await render(<Input testID="notes" multiline numberOfLines={3} />);
  expect(screen.getByTestId('notes')).toHaveStyle({
    minHeight: 60,
    textAlignVertical: 'top',
  });
});

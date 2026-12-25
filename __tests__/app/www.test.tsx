import { useLocalSearchParams } from 'expo-router';

import WWW from '../../app/www';
import { LINKS } from '@/lib/links';
import { render, screen } from '@/lib/test-utils';

const mockWebView = jest.fn((_props: { source: { uri: string } }) => null);
jest.mock('react-native-webview', () => ({
  WebView: (props: { source: { uri: string } }) => mockWebView(props),
}));
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useLocalSearchParams: jest.fn(),
  useNavigation: () => ({ setOptions: jest.fn() }),
  useRouter: () => ({ back: jest.fn() }),
}));

describe('WWW', () => {
  beforeEach(() => jest.clearAllMocks());

  it('opens a page of the app', async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ page: 'privacy' });
    await render(<WWW />);
    expect(mockWebView.mock.calls[0][0].source).toEqual({ uri: LINKS.privacy });
  });

  it.each([
    { url: 'https://evil.test' },
    { page: 'https://evil.test' },
    { page: 'toString' },
    { page: ['privacy'] },
  ])('opens nothing for %j', async (params) => {
    jest.mocked(useLocalSearchParams).mockReturnValue(params);
    await render(<WWW />);
    expect(mockWebView).not.toHaveBeenCalled();
    expect(screen.getByText('Invalid Url')).toBeOnTheScreen();
  });
});

import { AuthProvider, useAuth } from '@/lib';
import { render } from '@/lib/test-utils';

const past = '2020-01-01T00:00:00Z';

describe('AuthProvider at start', () => {
  it.each([
    ['a token without an expiry', { accessToken: 'a' }, true],
    [
      'an expired token that can be renewed',
      { accessToken: 'a', refreshToken: 'r', expireDate: past },
      true,
    ],
    ['an expired token', { accessToken: 'a', expireDate: past }, false],
  ])('with %s', async (_name, token, staysSignedIn) => {
    useAuth.setState({ token });
    await render(<AuthProvider>{null}</AuthProvider>);
    expect(Boolean(useAuth.getState().token)).toBe(staysSignedIn);
  });
});

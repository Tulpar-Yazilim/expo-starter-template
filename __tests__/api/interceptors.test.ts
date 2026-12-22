import {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

import { client } from '@/api/common/client';
import interceptors from '@/api/common/interceptors';
import { refreshClient } from '@/api/common/token-refresh';
import { useAuth } from '@/lib';

jest.mock('@dev-plugins/react-query', () => ({
  useReactQueryDevTools: jest.fn(),
}));

function answer(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown = {},
): Promise<AxiosResponse> {
  const response = { config, status, data, statusText: '', headers: {} };
  return status < 400
    ? Promise.resolve(response)
    : Promise.reject(new AxiosError('failed', undefined, config, {}, response));
}

const api = jest.fn();
const refresh = jest.fn();
const session = { accessToken: 'old', refreshToken: 'r1' };
const token = () => useAuth.getState().token;

describe('interceptors', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    client.defaults.adapter = api;
    refreshClient.defaults.adapter = refresh;
    interceptors();
    useAuth.setState({ token: session });
    // Accepts only the renewed token
    api.mockImplementation((config) =>
      config.headers.Authorization === 'Bearer new'
        ? answer(config, 200, [{ first_name: 'Ada' }])
        : answer(config, 401),
    );
    refresh.mockImplementation((config) =>
      answer(config, 200, { access_token: 'new', refresh_token: 'r2' }),
    );
  });

  it('renews the session once for requests that fail together', async () => {
    const responses = await Promise.all([client('/a'), client('/b')]);

    expect(responses.map((r) => r.data)).toEqual([
      [{ firstName: 'Ada' }],
      [{ firstName: 'Ada' }],
    ]);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(token()).toMatchObject({ accessToken: 'new', refreshToken: 'r2' });
  });

  it('sends the same body again after renewing', async () => {
    await client.post('/a', { firstName: 'Ada' });

    expect(api.mock.calls.map(([config]) => config.data)).toEqual([
      '{"first_name":"Ada"}',
      '{"first_name":"Ada"}',
    ]);
  });

  it('signs out when the API refuses the refresh token', async () => {
    refresh.mockImplementation((config) => answer(config, 403));

    await expect(client('/a')).rejects.toThrow();
    expect(token()).toBeUndefined();
  });

  it('stays signed in when the refresh could not be reached', async () => {
    refresh.mockRejectedValue(new AxiosError('Network Error'));

    await expect(client('/a')).rejects.toThrow();
    expect(token()).toEqual(session);
  });

  it('signs out when the renewed token is refused too', async () => {
    api.mockImplementation((config) => answer(config, 401));

    await expect(client('/a')).rejects.toThrow();
    expect(api).toHaveBeenCalledTimes(2);
    expect(token()).toBeUndefined();
  });

  it('does not repeat a request, or sign out, for the next user', async () => {
    const next = { accessToken: 'new', refreshToken: 'other' };
    api.mockImplementation((config) => {
      useAuth.getState().signOut();
      useAuth.getState().signIn(next);
      return answer(config, 401);
    });

    await expect(client.post('/a')).rejects.toThrow();
    expect(api).toHaveBeenCalledTimes(1);
    expect(refresh).not.toHaveBeenCalled();
    expect(token()).toEqual(next);
  });

  it('does not repeat a request when the user changes during the refresh', async () => {
    const next = { accessToken: 'new', refreshToken: 'other' };
    refresh.mockImplementation((config) => {
      useAuth.getState().signOut();
      useAuth.getState().signIn(next);
      return answer(config, 200, { access_token: 'stale' });
    });

    await expect(client.post('/a')).rejects.toThrow();
    expect(api).toHaveBeenCalledTimes(1);
    expect(token()).toEqual(next);
  });

  it('renews a token about to expire before using it', async () => {
    useAuth.setState({
      token: { ...session, expireDate: new Date().toISOString() },
    });

    await client('/a');
    expect(api).toHaveBeenCalledTimes(1);
  });
});

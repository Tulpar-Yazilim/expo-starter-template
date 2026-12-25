import { cleanup, fireEvent, render, screen, waitFor } from '@/lib/test-utils';

import { LoginForm } from '@/features/auth/components/login-form';

afterEach(cleanup);

describe('LoginForm Form ', () => {
  const LOGIN_BUTTON = 'login-button';
  it('renders correctly', async () => {
    await render(<LoginForm />);
    expect(await screen.findByText(/Sign in/i)).toBeOnTheScreen();
  });

  it('should display required error when values are empty', async () => {
    await render(<LoginForm />);

    const button = screen.getByTestId(LOGIN_BUTTON);
    expect(
      screen.queryByText(/Email or username is required/i),
    ).not.toBeOnTheScreen();
    await fireEvent.press(button);
    expect(
      await screen.findByText(/Email or username is required/i),
    ).toBeOnTheScreen();
    expect(screen.getByText(/Password is required/i)).toBeOnTheScreen();
  });

  it('should submit a username and a password shorter than the sign-up minimum', async () => {
    const onSubmit = jest.fn();
    await render(<LoginForm onSubmit={onSubmit} />);

    await fireEvent.changeText(screen.getByTestId('username-input'), 'emilys');
    await fireEvent.changeText(screen.getByTestId('password-input'), '1234');
    await fireEvent.press(screen.getByTestId(LOGIN_BUTTON));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });
});

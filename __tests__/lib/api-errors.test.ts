import { errorDescription, hasErrorCode } from '@/lib/api-errors';

const failure = (data: unknown) => ({ response: { data } });

describe('api errors', () => {
  const messages = [{ code: 'EmailTaken', description: 'Email is taken' }];

  it.each([
    ['a list', messages],
    ['a messages field', { messages }],
  ])('reads %s', (_name, body) => {
    expect(errorDescription(failure(body))).toBe('Email is taken');
    expect(hasErrorCode(failure(body), 'EmailTaken')).toBe(true);
    expect(hasErrorCode(failure(body), 'Other')).toBe(false);
  });

  it('reads a single message', () => {
    expect(errorDescription(failure({ message: 'Nope' }))).toBe('Nope');
  });

  it.each([null, new Error('offline'), failure('<html>'), failure(null)])(
    'has nothing to say about %p',
    (error) => {
      expect(errorDescription(error)).toBeUndefined();
      expect(hasErrorCode(error, 'EmailTaken')).toBe(false);
    },
  );
});

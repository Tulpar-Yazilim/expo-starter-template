import { storage } from '@/lib/storage';

it('removes the unencrypted token an earlier version left', () => {
  storage.set('auth-store', '{"state":{"token":{"accessToken":"old"}}}');
  require('@/lib/stores/auth-store');
  expect(storage.getString('auth-store')).toBeUndefined();
});

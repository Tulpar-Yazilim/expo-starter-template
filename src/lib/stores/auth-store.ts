import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { confirmDestructive } from '@/lib/confirm';
import { translate } from '@/lib/i18n';
import { queryClient } from '@/lib/providers/api-provider';
import { secureStateStorage } from '@/lib/secure-storage';
import { storage } from '@/lib/storage';

import { createSelectors } from '../utils';

interface TokenState {
  /** Can be missing on web, where the API's cookie carries the session. */
  accessToken?: string;
  refreshToken?: string;
  /** ISO date; leave it out when the API doesn't say when the token expires. */
  expireDate?: string;
}

interface AuthState {
  token?: TokenState;
  hydrated: boolean;
  /** Changes on every sign-out, so a late answer isn't taken for the next user's. */
  session: number;
  signIn: (state: TokenState) => void;
  signOut: () => void;
}

// Earlier versions kept the token here, unencrypted
storage.remove('auth-store');

const _useAuth = create<AuthState>()(
  persist(
    (set) => ({
      hydrated: false,
      session: 0,

      signIn: (state) => {
        set({ token: state });
      },
      signOut: () => {
        set((state) => ({ token: undefined, session: state.session + 1 }));
      },
    }),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => secureStateStorage),
      partialize: ({ token }) => ({
        // Any script on a web page can read this, so web only saves that
        // someone is signed in. The session itself is in an httpOnly cookie.
        token: Platform.OS === 'web' ? token && {} : token,
      }),
      onRehydrateStorage: () => () => {
        _useAuth.setState({ hydrated: true });
      },
    },
  ),
);

export const useAuth = createSelectors(_useAuth);

export const performSignOut = (): void => {
  _useAuth.getState().signOut();

  queryClient.clear();
};

export const signOut = (): void =>
  confirmDestructive({
    title: translate('settings.logout'),
    message: translate('settings.logoutConfirm.message'),
    cancelLabel: translate('common.cancel'),
    confirmLabel: translate('settings.logout'),
    onConfirm: performSignOut,
  });

export const signIn = (state: TokenState) => _useAuth.getState().signIn(state);

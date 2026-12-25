import type { ConfigContext, ExpoConfig } from '@expo/config';
import type { AppIconBadgeConfig } from 'app-icon-badge/types';

import { ClientEnv, Env } from './env';

const appIconBadgeConfig: AppIconBadgeConfig = {
  enabled: Env.APP_ENV !== 'production',
  badges: [
    {
      text: Env.APP_ENV,
      type: 'banner',
      color: 'white',
    },
    {
      text: Env.VERSION.toString(),
      type: 'ribbon',
      color: 'white',
    },
  ],
};

const sentryPlugin: NonNullable<ExpoConfig['plugins']> =
  Env.SENTRY_ORG && Env.SENTRY_PROJECT
    ? [
        [
          '@sentry/react-native/expo',
          { organization: Env.SENTRY_ORG, project: Env.SENTRY_PROJECT },
        ],
      ]
    : [];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: Env.NAME,
  description: `${Env.NAME} Mobile App`,
  owner: Env.EXPO_ACCOUNT_OWNER,
  scheme: Env.SCHEME,
  slug: 'reactnativetemplate',
  version: Env.VERSION.toString(),
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  // A new project has no EAS project to get updates from yet
  updates: Env.EAS_PROJECT_ID
    ? {
        fallbackToCacheTimeout: 0,
        url: `https://u.expo.dev/${Env.EAS_PROJECT_ID}`,
      }
    : { enabled: false },
  runtimeVersion: {
    policy: 'appVersion',
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: Env.BUNDLE_ID,
    config: {
      usesNonExemptEncryption: false,
    },
    infoPlist: {
      LSApplicationQueriesSchemes: [
        'https',
        'http',
        'blob',
        'mailto',
        'tel',
        'whatsapp',
      ],
    },
  },
  experiments: {
    reactCompiler: true,
    typedRoutes: true,
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#2E3C4B',
    },
    package: Env.PACKAGE,
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
  },
  plugins: [
    [
      'expo-build-properties',
      {
        ios: {
          deploymentTarget: '16.4',
        },
        android: {
          usePrecompiledHeaders: true,
        },
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#c2e0ee',
        image: './assets/splash-icon.png',
        imageWidth: 150,
      },
    ],
    [
      'expo-font',
      {
        fonts: ['./assets/fonts/Inter.ttf'],
      },
    ],
    'expo-dev-client',
    'expo-localization',
    ['expo-secure-store', { faceIDPermission: false }],
    // The sitemap lists every route, keep it out of production
    ['expo-router', { sitemap: Env.APP_ENV !== 'production' }],
    'expo-status-bar',
    ['app-icon-badge', appIconBadgeConfig],
    ['react-native-edge-to-edge'],
    // Uploads source maps, which needs a Sentry project and SENTRY_AUTH_TOKEN
    ...sentryPlugin,
  ],
  extra: {
    ...ClientEnv,
    eas: {
      projectId: Env.EAS_PROJECT_ID,
    },
  },
});

import { Link } from 'expo-router';
import type React from 'react';
import { type ReactNode } from 'react';
import { Platform } from 'react-native';

import { openLinkInBrowser } from '@/lib';
import { type LinkName, LINKS } from '@/lib/links';

import { Item } from './item';

type LinkItemProps = {
  page: LinkName;
  icon?: ReactNode;
};

// react-native-webview has no web support, so web opens the page in a new tab
export const LinkItem = ({ page, icon }: LinkItemProps): React.JSX.Element =>
  Platform.OS === 'web' ? (
    <Item
      text={`settings.${page}`}
      icon={icon}
      onPress={() => openLinkInBrowser(LINKS[page])}
    />
  ) : (
    <Link asChild href={{ pathname: '/www', params: { page } }}>
      <Item text={`settings.${page}`} icon={icon} />
    </Link>
  );

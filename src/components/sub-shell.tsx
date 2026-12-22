import type React from 'react';
import { type RefreshControlProps } from 'react-native';

import {
  CircleBackButton,
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';

type SubShellProps = {
  title: string;
  children: React.ReactNode;
  /** Set to false when the body scrolls itself, such as a list. */
  scrollable?: boolean;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  /** For the scrolling body (scrollable only). */
  refreshControl?: React.ReactElement<RefreshControlProps>;
};

/**
 * A detail screen with a back button, a title and an optional footer that
 * stays above the bottom edge. Use it on routes with `headerShown: false`.
 */
export function SubShell({
  title,
  children,
  scrollable = true,
  headerRight,
  footer,
  refreshControl,
}: SubShellProps): React.ReactElement {
  return (
    <View className="flex-1 bg-white dark:bg-charcoal-950">
      <SafeAreaView
        edges={footer ? ['top', 'bottom'] : ['top']}
        style={{ flex: 1 }}
      >
        <FocusAwareStatusBar />
        <View className="flex-row items-center border-b border-neutral-200 px-4 py-2 dark:border-neutral-700">
          <View className="min-w-11 items-start">
            <CircleBackButton />
          </View>
          <Text
            numberOfLines={1}
            accessibilityRole="header"
            className="flex-1 px-2 text-center text-lg font-bold"
          >
            {title}
          </Text>
          <View className="min-w-11 items-end">{headerRight}</View>
        </View>

        {scrollable ? (
          <ScrollView
            className="flex-1"
            contentContainerClassName="gap-3 p-4 pb-10"
            refreshControl={refreshControl}
            automaticallyAdjustKeyboardInsets
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View className="flex-1">{children}</View>
        )}

        {footer ? <View className="px-4">{footer}</View> : null}
      </SafeAreaView>
    </View>
  );
}

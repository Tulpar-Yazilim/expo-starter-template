import { useColorScheme } from 'nativewind';
import type React from 'react';
import { View } from 'react-native';

import { Button } from './button';
import colors from './colors';
import { Icon, type IoniconsIconName } from './icon';
import { Text } from './text';

type Action = {
  label: string;
  onPress: () => void;
};

type RichEmptyStateProps = {
  icon: IoniconsIconName;
  title: string;
  message: string;
  primaryAction?: Action;
  secondaryAction?: Action;
};

/** An empty screen that says why it's empty and what to do about it. */
export function RichEmptyState({
  icon,
  title,
  message,
  primaryAction,
  secondaryAction,
}: RichEmptyStateProps): React.ReactElement {
  const { colorScheme } = useColorScheme();

  return (
    <View className="items-center gap-2 px-6 py-14">
      <View className="mb-2 size-20 items-center justify-center rounded-full bg-primary-50 dark:bg-charcoal-800">
        <Icon
          type="ionicons"
          name={icon}
          size={32}
          color={
            colorScheme === 'dark' ? colors.primary[300] : colors.primary[600]
          }
        />
      </View>
      <Text className="text-center text-xl font-bold">{title}</Text>
      <Text className="max-w-xs text-center text-sm leading-6 text-neutral-500 dark:text-neutral-400">
        {message}
      </Text>
      {primaryAction || secondaryAction ? (
        <View className="mt-2 w-full max-w-xs">
          {primaryAction ? <Button {...primaryAction} /> : null}
          {secondaryAction ? (
            <Button variant="outline" {...secondaryAction} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

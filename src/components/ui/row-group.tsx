import { useColorScheme } from 'nativewind';
import type React from 'react';
import { Pressable, View } from 'react-native';

import colors from './colors';
import { Icon, type IoniconsIconName } from './icon';
import { Text } from './text';

export type RowItem = {
  label: string;
  value?: string;
  icon?: IoniconsIconName;
  danger?: boolean;
  /** A row without an action is information, not a button. */
  onPress?: () => void;
};

function Row({
  label,
  value,
  icon,
  danger = false,
  onPress,
  isLast,
}: RowItem & { isLast: boolean }): React.ReactElement {
  const { colorScheme } = useColorScheme();
  const mutedColor =
    colorScheme === 'dark' ? colors.neutral[400] : colors.neutral[500];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessible
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={value ? `${label}, ${value}` : label}
      className={`flex-row items-center gap-3 px-4 py-3 ${
        isLast ? '' : 'border-b border-neutral-200 dark:border-neutral-700'
      }`}
    >
      {icon ? (
        <View className="size-8 items-center justify-center rounded-lg bg-neutral-100 dark:bg-charcoal-700">
          <Icon
            type="ionicons"
            name={icon}
            size={16}
            color={danger ? colors.danger[500] : mutedColor}
          />
        </View>
      ) : null}
      <Text
        numberOfLines={1}
        className={`flex-1 font-medium ${danger ? 'text-danger-500 dark:text-danger-500' : ''}`}
      >
        {label}
      </Text>
      {value ? (
        // Capped, so a long value can't squeeze the label out.
        <Text
          numberOfLines={1}
          className="max-w-[45%] text-sm text-neutral-500 dark:text-neutral-400"
        >
          {value}
        </Text>
      ) : null}
      {onPress && !danger ? (
        <Icon
          type="feather"
          name="chevron-right"
          size={16}
          color={mutedColor}
        />
      ) : null}
    </Pressable>
  );
}

type RowGroupProps = {
  title?: string;
  items: Array<RowItem>;
};

/** A titled card of rows, described as data. */
export function RowGroup({ title, items }: RowGroupProps): React.ReactElement {
  return (
    <View className="gap-1">
      {title ? (
        <Text className="px-1 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          {title}
        </Text>
      ) : null}
      <View className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-charcoal-800">
        {items.map((item, index) => (
          <Row key={item.label} {...item} isLast={index === items.length - 1} />
        ))}
      </View>
    </View>
  );
}

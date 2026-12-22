import type React from 'react';
import { Pressable } from 'react-native';

import { Text } from './text';

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
  /** What a screen reader says when the label alone is ambiguous. */
  accessibilityLabel?: string;
};

/** One choice in a row of filters; a screen reader hears which is on. */
export function FilterChip({
  label,
  selected,
  onPress,
  disabled = false,
  testID,
  accessibilityLabel,
}: FilterChipProps): React.ReactElement {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, disabled }}
      className={`rounded-full border px-4 py-2.5 ${disabled ? 'opacity-50' : ''} ${
        selected
          ? 'border-primary-600 bg-primary-600'
          : 'border-neutral-300 bg-white dark:border-neutral-700 dark:bg-charcoal-800'
      }`}
    >
      <Text
        className={`text-sm font-medium ${
          selected ? 'text-white' : 'text-neutral-700 dark:text-neutral-200'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

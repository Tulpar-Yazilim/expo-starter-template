import type React from 'react';

import { Switch, Text, View } from '@/components/ui';

type ToggleRowProps = {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  testID?: string;
};

/** A setting that is on or off. */
export function ToggleRow({
  label,
  description,
  checked,
  onChange,
  disabled,
  testID,
}: ToggleRowProps): React.ReactElement {
  return (
    <View className="flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1">
        <Text className="font-medium">{label}</Text>
        {description ? (
          <Text className="text-sm text-neutral-500 dark:text-neutral-400">
            {description}
          </Text>
        ) : null}
      </View>
      <Switch
        testID={testID}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        accessibilityLabel={label}
      />
    </View>
  );
}

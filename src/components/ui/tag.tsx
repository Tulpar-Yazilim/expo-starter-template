import type React from 'react';
import { View } from 'react-native';

import { Text } from './text';

const TONES = {
  neutral: {
    container: 'bg-neutral-200 dark:bg-charcoal-700',
    label: 'text-neutral-700 dark:text-neutral-200',
  },
  primary: {
    container: 'bg-primary-100 dark:bg-primary-900',
    label: 'text-primary-700 dark:text-primary-200',
  },
  success: {
    container: 'bg-success-100 dark:bg-success-900',
    label: 'text-success-800 dark:text-success-200',
  },
  warning: {
    container: 'bg-warning-100 dark:bg-warning-900',
    label: 'text-warning-800 dark:text-warning-200',
  },
  danger: {
    container: 'bg-danger-100 dark:bg-danger-900',
    label: 'text-danger-700 dark:text-danger-200',
  },
} as const;

type TagProps = {
  label: string;
  tone?: keyof typeof TONES;
};

/** A short, read-only status or category. */
export function Tag({ label, tone = 'neutral' }: TagProps): React.ReactElement {
  return (
    <View
      className={`self-start rounded-full px-3 py-1 ${TONES[tone].container}`}
    >
      <Text className={`text-xs font-semibold ${TONES[tone].label}`}>
        {label}
      </Text>
    </View>
  );
}

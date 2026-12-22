import type React from 'react';
import { View } from 'react-native';

type StepProgressProps = {
  total: number;
  /** Zero based. */
  current: number;
};

/** Where the user is in a flow of a few steps. */
export function StepProgress({
  total,
  current,
}: StepProgressProps): React.ReactElement {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: total, now: current + 1 }}
      className="flex-row items-center gap-1.5"
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          className={`h-1 rounded-full ${
            index <= current
              ? 'bg-primary-600 dark:bg-primary-300'
              : 'bg-neutral-300 dark:bg-charcoal-700'
          }`}
          style={{ flex: index === current ? 2 : 1 }}
        />
      ))}
    </View>
  );
}

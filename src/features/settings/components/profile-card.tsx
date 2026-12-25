import type React from 'react';

import { LoadError } from '@/components/load-error';
import { SkeletonPlaceholder, Text, View } from '@/components/ui';

import { useUser } from '../api/use-user';

function Profile(): React.ReactElement {
  const { data: user, isPending, refetch } = useUser();

  if (isPending) {
    return (
      <View className="flex-row items-center gap-4 p-4">
        <SkeletonPlaceholder
          variant="circle"
          width={56}
          height={56}
          marginBottom={0}
        />
        <View className="flex-1">
          <SkeletonPlaceholder width="60%" />
          <SkeletonPlaceholder width="80%" marginBottom={0} />
        </View>
      </View>
    );
  }
  if (!user) {
    return <LoadError onRetry={() => void refetch()} />;
  }

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;
  return (
    <View className="flex-row items-center gap-4 p-4">
      <View className="size-14 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900">
        <Text className="text-xl font-bold text-primary-600 dark:text-primary-300">
          {initials.toUpperCase()}
        </Text>
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="text-base font-bold dark:text-white">
          {user.firstName} {user.lastName}
        </Text>
        <Text className="text-sm text-neutral-500 dark:text-neutral-400">
          {user.email}
        </Text>
      </View>
    </View>
  );
}

export const ProfileCard = (): React.ReactElement => (
  <View className="mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-charcoal-800">
    <Profile />
  </View>
);

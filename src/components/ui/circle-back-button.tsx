import { useRouter } from 'expo-router';
import { useColorScheme } from 'nativewind';
import type React from 'react';
import { Pressable } from 'react-native';

import { translate } from '../../lib/i18n';
import colors from './colors';
import { Icon } from './icon';

type CircleBackButtonProps = {
  /** For use over a photo or other dark artwork. */
  overlay?: boolean;
};

export function CircleBackButton({
  overlay = false,
}: CircleBackButtonProps): React.ReactElement {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const isLight = overlay || colorScheme === 'dark';

  return (
    <Pressable
      testID="circle-back-button"
      onPress={() => router.back()}
      accessibilityLabel={translate('a11y.back')}
      accessibilityRole="button"
      className={`size-11 items-center justify-center rounded-full ${
        overlay ? 'bg-black/30' : 'bg-neutral-100 dark:bg-charcoal-800'
      }`}
    >
      <Icon
        type="feather"
        name="chevron-left"
        size={24}
        color={isLight ? colors.white : colors.black}
      />
    </Pressable>
  );
}

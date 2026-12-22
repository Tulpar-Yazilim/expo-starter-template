import { useColorScheme } from 'nativewind';
import type React from 'react';

import {
  colors,
  Icon,
  Options,
  type OptionType,
  Pressable,
  Text,
  useModal,
} from '@/components/ui';
import { type Language, LANGUAGE_NAMES, translate, useAppStore } from '@/lib';

const OPTIONS: Array<OptionType> = Object.entries(LANGUAGE_NAMES).map(
  ([value, label]) => ({ value, label }),
);

/** Picks the language before signing in, where the settings can't be reached. */
export function LanguageSwitcher(): React.ReactElement {
  const language = useAppStore((state) => state.language);
  const changeLanguage = useAppStore((state) => state.changeLanguage);
  const modal = useModal();
  const { colorScheme } = useColorScheme();

  const onSelect = (option: OptionType): void => {
    changeLanguage(option.value as Language);
    modal.dismiss();
  };

  return (
    <>
      <Pressable
        testID="language-switcher"
        onPress={() => modal.present()}
        accessibilityRole="button"
        accessibilityLabel={`${translate('settings.language')}, ${
          language ? LANGUAGE_NAMES[language] : ''
        }`}
        className="h-11 flex-row items-center gap-1.5 self-start rounded-full bg-neutral-100 px-3 dark:bg-charcoal-800"
      >
        <Icon
          type="feather"
          name="globe"
          size={16}
          color={colorScheme === 'dark' ? colors.white : colors.black}
        />
        <Text className="text-xs font-bold uppercase">{language}</Text>
      </Pressable>
      <Options
        ref={modal.ref}
        options={OPTIONS}
        onSelect={onSelect}
        value={language}
      />
    </>
  );
}

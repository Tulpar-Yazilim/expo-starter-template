import { Env } from '@env';
import { Link } from 'expo-router';
import { useColorScheme } from 'nativewind';
import React from 'react';

import {
  colors,
  FocusAwareStatusBar,
  Icon,
  Pressable,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import { signOut } from '@/lib';

import { DeleteAccountItem } from './delete-account-item';
import { Item } from './item';
import { ItemsContainer } from './items-container';
import { LanguageItem } from './language-item';
import { LinkItem } from './link-item';
import { ProfileCard } from './profile-card';
import { ThemeItem } from './theme-item';

export function SettingsScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const iconColor = isDark ? colors.neutral[400] : colors.neutral[500];

  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView
        className="flex-1 bg-neutral-50 dark:bg-charcoal-900"
        contentContainerClassName="px-4 pb-8 pt-6 gap-4"
        showsVerticalScrollIndicator={false}
      >
        <ProfileCard />

        {/* Account */}
        <ItemsContainer title="settings.account.title">
          <Link asChild href={{ pathname: '/update-password' }}>
            <Item
              text="settings.account.password"
              icon={
                <Icon type="feather" name="lock" size={16} color={iconColor} />
              }
            />
          </Link>
          <DeleteAccountItem
            icon={
              <Icon type="feather" name="trash-2" size={16} color={iconColor} />
            }
          />
        </ItemsContainer>

        {/* General */}
        <ItemsContainer title="settings.general">
          <LanguageItem />
          <ThemeItem />
        </ItemsContainer>

        {/* Links */}
        <ItemsContainer title="settings.links">
          <LinkItem
            page="privacy"
            icon={
              <Icon type="feather" name="shield" size={16} color={iconColor} />
            }
          />
          <LinkItem
            page="terms"
            icon={
              <Icon
                type="feather"
                name="file-text"
                size={16}
                color={iconColor}
              />
            }
          />
          <LinkItem
            page="website"
            icon={
              <Icon type="feather" name="globe" size={16} color={iconColor} />
            }
          />
        </ItemsContainer>

        {/* About */}
        <ItemsContainer title="settings.about">
          <Item
            text="settings.version"
            value={Env.VERSION}
            icon={
              <Icon type="feather" name="info" size={16} color={iconColor} />
            }
          />
        </ItemsContainer>

        {/* Logout */}
        <View className="overflow-hidden rounded-xl border border-danger-200 bg-white dark:border-danger-900/60 dark:bg-charcoal-800">
          <Pressable
            onPress={signOut}
            className="flex-row items-center gap-3 px-4 py-3"
          >
            <View className="size-8 items-center justify-center rounded-lg bg-danger-50 dark:bg-danger-900/40">
              <Icon
                type="feather"
                name="log-out"
                size={16}
                color={colors.danger[500]}
              />
            </View>
            <Text
              className="font-medium text-danger-500"
              tx="settings.logout"
            />
          </Pressable>
        </View>
      </ScrollView>
    </>
  );
}

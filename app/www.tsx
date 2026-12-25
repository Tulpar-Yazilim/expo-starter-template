import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { Text } from '@/components/ui';
import { translate } from '@/lib';
import { isLinkName, LINKS } from '@/lib/links';

/**
 * Shows one of the app's own pages. It takes a name rather than an address, as
 * any website or app can open this screen through the app's scheme.
 */
export default function WWW() {
  const router = useRouter();
  const { page } = useLocalSearchParams();
  const navigation = useNavigation();
  const name = isLinkName(page) ? page : undefined;

  useEffect(() => {
    if (name) {
      navigation.setOptions({ title: translate(`settings.${name}`) });
    }
  }, [navigation, name]);

  if (!name) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-lg text-red-500">
          {translate('www.invalidUrl')}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <WebView
        source={{ uri: LINKS[name] }}
        className="flex-1"
        onError={() => router.back()}
      />
    </View>
  );
}

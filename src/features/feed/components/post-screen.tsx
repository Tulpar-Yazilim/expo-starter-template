import { useLocalSearchParams } from 'expo-router';
import type React from 'react';

import { LoadError } from '@/components/load-error';
import { SubShell } from '@/components/sub-shell';
import { SkeletonDetail, Tag, Text, View } from '@/components/ui';
import { translate } from '@/lib';

import { usePost } from '../api/use-post';

function PostContent({ id }: { id: string }): React.ReactElement {
  const { data: post, isPending, refetch } = usePost({ variables: { id } });

  if (isPending) {
    return <SkeletonDetail media={false} />;
  }
  if (!post) {
    return <LoadError onRetry={() => void refetch()} />;
  }
  return (
    <>
      <Text className="text-2xl font-bold">{post.title}</Text>
      <View className="flex-row flex-wrap gap-2">
        {post.tags.map((tag) => (
          <Tag key={tag} label={tag} tone="primary" />
        ))}
      </View>
      <Text className="leading-6">{post.body}</Text>
    </>
  );
}

export function PostScreen(): React.ReactElement {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <SubShell title={translate('feed.post')}>
      <PostContent id={id} />
    </SubShell>
  );
}

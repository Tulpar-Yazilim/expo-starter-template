import { useRouter } from 'expo-router';
import type React from 'react';

import { LoadError } from '@/components/load-error';
import { LoadMore } from '@/components/load-more';
import {
  FocusAwareStatusBar,
  List,
  RichEmptyState,
  SkeletonList,
  View,
} from '@/components/ui';
import { translate, usePullToRefresh } from '@/lib';

import { usePosts } from '../api/use-posts';
import { type Post } from '../types';
import { PostRow } from './post-row';

const renderPost = ({ item }: { item: Post }): React.ReactElement => (
  <PostRow post={item} />
);

function Posts(): React.ReactElement {
  const router = useRouter();
  const { items, isLoading, isError, refetch, ...paging } = usePosts();
  const pullToRefresh = usePullToRefresh(refetch);

  if (isLoading) {
    return (
      <View className="p-4">
        <SkeletonList rows={8} media={false} />
      </View>
    );
  }
  // A failed refresh or next page keeps the posts that are already there
  if (isError && items.length === 0) {
    return <LoadError onRetry={() => void refetch()} />;
  }
  return (
    <List<Post>
      {...pullToRefresh}
      data={items}
      renderItem={renderPost}
      keyExtractor={(post) => String(post.id)}
      ListEmptyComponent={
        <RichEmptyState
          icon="newspaper-outline"
          title={translate('feed.empty.title')}
          message={translate('feed.empty.message')}
          primaryAction={{
            label: translate('feed.addPost.title'),
            onPress: () => router.push('/feed/add-post'),
          }}
        />
      }
      ListFooterComponent={
        <View className="p-4">
          <LoadMore {...paging} />
        </View>
      }
    />
  );
}

export function FeedScreen(): React.ReactElement {
  return (
    <View className="flex-1">
      <FocusAwareStatusBar />
      <Posts />
    </View>
  );
}

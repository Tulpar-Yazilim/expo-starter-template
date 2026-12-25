import { Link } from 'expo-router';
import type React from 'react';

import { Pressable, Text } from '@/components/ui';

import { type Post } from '../types';

type PostRowProps = { post: Post };

export function PostRow({ post }: PostRowProps): React.ReactElement {
  return (
    <Link asChild href={{ pathname: '/feed/[id]', params: { id: post.id } }}>
      <Pressable
        testID={`post-${post.id}`}
        accessibilityRole="button"
        className="gap-1 border-b border-neutral-200 p-4 dark:border-neutral-700"
      >
        <Text className="font-semibold">{post.title}</Text>
        <Text
          numberOfLines={2}
          className="text-sm text-neutral-500 dark:text-neutral-400"
        >
          {post.body}
        </Text>
      </Pressable>
    </Link>
  );
}

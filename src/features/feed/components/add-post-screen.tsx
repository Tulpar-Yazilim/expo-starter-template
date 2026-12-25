import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import type React from 'react';
import { useForm } from 'react-hook-form';
import { showMessage } from 'react-native-flash-message';
import { z } from 'zod';

import { SubShell } from '@/components/sub-shell';
import { Button, ControlledInput } from '@/components/ui';
import { errorDescription, translate } from '@/lib';

import { useAddPost } from '../api/use-add-post';
import { POSTS_KEY } from '../api/use-posts';

// A function, so the messages are in the language the form opens in
const createSchema = () =>
  z.object({
    title: z.string().trim().min(1, translate('feed.addPost.titleRequired')),
    body: z.string().trim().min(1, translate('feed.addPost.bodyRequired')),
  });

type FormType = z.infer<ReturnType<typeof createSchema>>;

export function AddPostScreen(): React.ReactElement {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { handleSubmit, control } = useForm<FormType>({
    resolver: zodResolver(createSchema()),
    defaultValues: { title: '', body: '' },
  });
  const { mutate: addPost, isPending } = useAddPost({
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: POSTS_KEY });
      showMessage({
        message: translate('feed.addPost.success'),
        type: 'success',
      });
      router.back();
    },
    onError: (error) =>
      showMessage({
        message: errorDescription(error) ?? translate('common.errorOccurred'),
        type: 'danger',
      }),
  });

  return (
    <SubShell title={translate('feed.addPost.title')}>
      <ControlledInput
        testID="post-title-input"
        autoCapitalize="sentences"
        control={control}
        name="title"
        label={translate('feed.addPost.titleField')}
      />
      <ControlledInput
        testID="post-body-input"
        autoCapitalize="sentences"
        multiline
        control={control}
        name="body"
        label={translate('feed.addPost.bodyField')}
      />
      <Button
        testID="add-post-button"
        label={translate('feed.addPost.submit')}
        onPress={() => handleSubmit((post) => addPost(post))()}
        loading={isPending}
        disabled={isPending}
      />
    </SubShell>
  );
}

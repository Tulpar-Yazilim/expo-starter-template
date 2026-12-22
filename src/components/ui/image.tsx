import type { ImageProps, ImageSource } from 'expo-image';
import { Image as NImage } from 'expo-image';
import { cssInterop } from 'nativewind';
import { useCallback, useMemo } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-worklets';

import * as Images from '../../../assets';
import { useImageViewer } from '../../lib/providers';

type ImagesTypes = keyof typeof Images;

export type ImgProps = ImageProps & {
  className?: string;
  source: ImagesTypes | number | ImageSource;
  canFullScreen?: boolean;
  images?: Array<string | null>;
};

cssInterop(NImage, { className: 'style' });

function resolveSource(source: ImgProps['source']) {
  if (typeof source === 'string' && source in Images) {
    // eslint-disable-next-line import/namespace
    return Images[source as never];
  }

  return source;
}

export const Image = ({
  style,
  className,
  placeholder = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4',
  source,
  canFullScreen = false,
  images,
  ...props
}: ImgProps) => {
  const { open } = useImageViewer();

  const resolved = resolveSource(source);
  const uri =
    resolved && typeof resolved === 'object' && 'uri' in resolved
      ? resolved.uri
      : undefined;

  // Without a gallery, the image itself opens
  const openableImages = useMemo(
    () => (images ?? [uri]).flatMap((image) => (image ? [{ uri: image }] : [])),
    [images, uri],
  );

  const handleOpen = useCallback(() => {
    if (!openableImages.length) {
      return;
    }
    open(openableImages, 0);
  }, [openableImages, open]);

  const tapGesture = useMemo(
    () =>
      Gesture.Tap().onEnd(() => {
        runOnJS(handleOpen)();
      }),
    [handleOpen],
  );

  const image = (
    <NImage
      className={className}
      placeholder={placeholder}
      placeholderContentFit="cover"
      transition={250}
      style={style}
      source={resolved}
      contentFit="contain"
      contentPosition="center"
      // A recycled list cell clears instead of showing the previous image
      recyclingKey={uri}
      {...props}
    />
  );

  return canFullScreen ? (
    <GestureDetector gesture={tapGesture}>{image}</GestureDetector>
  ) : (
    image
  );
};

export const preloadImages = (sources: Array<string>) => {
  NImage.prefetch(sources);
};

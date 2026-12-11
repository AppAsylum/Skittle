import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { imageSource } from '../utils/media';
import { COLORS, RADIUS } from '../theme';

type Props = {
  image: string;
  width: number;
  onDoubleTap?: () => void;
  onPress?: () => void;
};

const clamp = (r: number) => Math.min(1.25, Math.max(0.6, r));

// A post photo. This React Native version ignores fill-the-box sizing on
// images, so the photo always gets an explicit width and height. A double tap
// likes the post with a heart burst.
const PostImage = ({ image, width, onDoubleTap, onPress }: Props) => {
  const source = imageSource(image)!;
  const [ratio, setRatio] = useState(() => {
    const r = Image.resolveAssetSource(source as never);
    return r?.width && r?.height ? clamp(r.height / r.width) : 0.75;
  });
  const heart = useRef(new Animated.Value(0)).current;
  const lastTap = useRef(0);
  const single = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof source === 'object' && 'uri' in (source as object)) {
      Image.getSize(
        (source as { uri: string }).uri,
        (w, h) => setRatio(clamp(h / w)),
        () => {},
      );
    }
  }, [source]);

  useEffect(
    () => () => {
      if (single.current) {
        clearTimeout(single.current);
      }
    },
    [],
  );

  const burst = () => {
    heart.setValue(0);
    Animated.sequence([
      Animated.spring(heart, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.timing(heart, {
        toValue: 2,
        duration: 260,
        delay: 350,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 280) {
      if (single.current) {
        clearTimeout(single.current);
      }
      lastTap.current = 0;
      burst();
      onDoubleTap?.();
      return;
    }
    lastTap.current = now;
    if (onPress) {
      single.current = setTimeout(onPress, 290);
    }
  };

  const height = Math.round(width * ratio);
  return (
    <Pressable onPress={onTap}>
      <View style={[styles.frame, { width, height }]}>
        <Image source={source} style={{ width, height }} resizeMode="cover" />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.heart,
            {
              opacity: heart.interpolate({
                inputRange: [0, 0.2, 1, 2],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                {
                  scale: heart.interpolate({
                    inputRange: [0, 1, 2],
                    outputRange: [0.3, 1, 1.25],
                  }),
                },
              ],
            },
          ]}
        >
          <Ionicons name="heart" size={96} color={COLORS.white} />
        </Animated.View>
      </View>
    </Pressable>
  );
};

export default PostImage;

const styles = StyleSheet.create({
  frame: {
    borderRadius: RADIUS.xl,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceRaised,
  },
  heart: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
});

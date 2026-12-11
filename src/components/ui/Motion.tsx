import React, { useEffect, useRef } from 'react';
import {
  Animated,
  DimensionValue,
  Easing,
  LayoutAnimation,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { COLORS, RADIUS } from '../../theme';

// Small motion toolkit on React Native's Animated API (no extra native deps).

type Kids = { children?: React.ReactNode; style?: StyleProp<ViewStyle> };

// Smoothly animate the next layout change (items added, removed, resized).
export const animateLayout = () =>
  LayoutAnimation.configureNext({
    duration: 260,
    create: { type: 'easeInEaseOut', property: 'opacity' },
    update: { type: 'spring', springDamping: 0.85 },
    delete: { type: 'easeInEaseOut', property: 'opacity' },
  });

// Later list items wait a little longer, capped so long lists don't drag.
export const stagger = (index: number, step = 55, max = 8) =>
  Math.min(index, max) * step;

// Fades and slides its children in once, when it mounts.
export const FadeIn = ({
  children,
  delay = 0,
  from = 16,
  duration = 420,
  style,
}: Kids & { delay?: number; from?: number; duration?: number }) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [v, delay, duration]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v,
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [from, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

// Springs its children (scale up and back) every time `trigger` changes.
export const Bump = ({
  trigger,
  children,
  style,
  to = 1.3,
}: Kids & { trigger: unknown; to?: number }) => {
  const s = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    s.setValue(1);
    Animated.sequence([
      Animated.timing(s, { toValue: to, duration: 110, useNativeDriver: true }),
      Animated.spring(s, {
        toValue: 1,
        friction: 4,
        tension: 160,
        useNativeDriver: true,
      }),
    ]).start();
  }, [trigger, s, to]);
  return (
    <Animated.View style={[style, { transform: [{ scale: s }] }]}>
      {children}
    </Animated.View>
  );
};

// Shakes sideways each time `trigger` changes to a truthy value (form errors).
export const Shake = ({
  trigger,
  children,
  style,
}: Kids & { trigger: unknown }) => {
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!trigger) {
      return;
    }
    Animated.sequence(
      [10, -10, 7, -7, 3, 0].map(toValue =>
        Animated.timing(x, { toValue, duration: 50, useNativeDriver: true }),
      ),
    ).start();
  }, [trigger, x]);
  return (
    <Animated.View style={[style, { transform: [{ translateX: x }] }]}>
      {children}
    </Animated.View>
  );
};

// Shimmering placeholder block shown while content loads.
export const Skeleton = ({
  width = '100%',
  height = 16,
  radius = RADIUS.sm,
  style,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(v, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: COLORS.surfaceRaised,
        },
        style,
        {
          opacity: v.interpolate({
            inputRange: [0, 1],
            outputRange: [0.45, 1],
          }),
        },
      ]}
    />
  );
};

// Springs its children in from nothing when they mount.
export const PopIn = ({
  children,
  style,
  delay = 0,
}: Kids & { delay?: number }) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, {
      toValue: 1,
      delay,
      friction: 5,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [v, delay]);
  return (
    <Animated.View style={[style, { transform: [{ scale: v }] }]}>
      {children}
    </Animated.View>
  );
};

// Gentle endless float up and down (illustrations).
export const Float = ({
  children,
  style,
  distance = 8,
  duration = 2400,
}: Kids & { distance?: number; duration?: number }) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(v, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, duration]);
  return (
    <Animated.View
      style={[
        style,
        {
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -distance],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

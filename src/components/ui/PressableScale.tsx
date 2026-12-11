import React, { useState } from 'react';
import {
  Animated,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  children?: React.ReactNode;
};

// Pressable that gently shrinks while held. `style` sits on the Pressable
// itself so layout props (flex, width, margins) size the touch target.
const PressableScale = ({
  children,
  style,
  scaleTo = 0.96,
  disabled,
  ...rest
}: Props) => {
  const scale = useState(() => new Animated.Value(1))[0];
  const to = (v: number) =>
    Animated.spring(scale, {
      toValue: v,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();
  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={() => to(scaleTo)}
      onPressOut={() => to(1)}
      {...rest}
      style={[
        style,
        { transform: [{ scale }] },
        disabled ? { opacity: 0.5 } : null,
      ]}
    >
      {children}
    </AnimatedPressable>
  );
};

export default PressableScale;

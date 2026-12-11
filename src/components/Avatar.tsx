import React from 'react';
import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { avatarSource } from '../utils/media';
import { COLORS } from '../theme';

type Props = {
  image?: string | null;
  size?: number;
  ring?: boolean;
  style?: StyleProp<ViewStyle>;
};

// Rounded-square avatar, as in the original Skittle design. `ring` adds the
// green story ring.
const Avatar = ({ image, size = 44, ring, style }: Props) => {
  const radius = size * 0.32;
  const img = (
    <Image
      source={avatarSource(image)}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: COLORS.surfaceRaised,
      }}
    />
  );
  if (!ring) {
    return (
      <View style={[styles.wrap, { borderRadius: radius }, style]}>{img}</View>
    );
  }
  return (
    <View
      style={[styles.ring, { borderRadius: radius + 5, padding: 2.5 }, style]}
    >
      <View
        style={{
          backgroundColor: COLORS.white,
          borderRadius: radius + 3,
          padding: 2,
        }}
      >
        {img}
      </View>
    </View>
  );
};

export default Avatar;

const styles = StyleSheet.create({
  wrap: { borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  ring: { borderWidth: 2.5, borderColor: COLORS.primary },
});

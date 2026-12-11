import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Skeleton } from './ui/Motion';
import { COLORS, RADIUS, SPACING } from '../theme';

// Placeholder card shown while the feed loads.
const PostSkeleton = ({ image = true }: { image?: boolean }) => (
  <View style={styles.card}>
    <View style={styles.row}>
      <Skeleton width={44} height={44} radius={14} />
      <View style={{ flex: 1, gap: 6 }}>
        <Skeleton width="45%" height={14} />
        <Skeleton width="20%" height={10} />
      </View>
    </View>
    <Skeleton width="90%" height={12} style={{ marginTop: 16 }} />
    <Skeleton width="70%" height={12} style={{ marginTop: 8 }} />
    {image ? (
      <Skeleton height={220} radius={RADIUS.xl} style={{ marginTop: 14 }} />
    ) : null}
  </View>
);

export default PostSkeleton;

const styles = StyleSheet.create({
  card: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.xxl + 4,
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});

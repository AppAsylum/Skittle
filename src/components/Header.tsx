import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import PressableScale from './ui/PressableScale';
import { COLORS, RADIUS, TYPE } from '../theme';

type Props = { title?: string; back?: boolean; right?: React.ReactNode };

export const BackButton = () => {
  const nav = useNavigation();
  return (
    <PressableScale
      onPress={() => nav.goBack()}
      style={styles.back}
      hitSlop={8}
    >
      <Ionicons name="chevron-back" size={24} color={COLORS.textDark} />
    </PressableScale>
  );
};

const Header = ({ title, back = true, right }: Props) => (
  <View style={styles.row}>
    <View style={styles.side}>{back ? <BackButton /> : null}</View>
    <Text style={[TYPE.heading, styles.title]} numberOfLines={1}>
      {title}
    </Text>
    <View style={[styles.side, { alignItems: 'flex-end' }]}>{right}</View>
  </View>
);

export default Header;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    marginBottom: 8,
  },
  side: { width: 52 },
  title: { flex: 1, textAlign: 'center', fontSize: 20 },
  back: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.sm,
    backgroundColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { PopIn } from './ui/Motion';
import { COLORS, TYPE } from '../theme';

type Props = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  text?: string;
  children?: React.ReactNode;
};

const EmptyState = ({ icon, title, text, children }: Props) => (
  <View style={styles.wrap}>
    <PopIn style={styles.circle}>
      <Ionicons name={icon} size={34} color={COLORS.primary} />
    </PopIn>
    <Text style={[TYPE.heading, { marginTop: 16 }]}>{title}</Text>
    {text ? <Text style={[TYPE.body, styles.text]}>{text}</Text> : null}
    {children}
  </View>
);

export default EmptyState;

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32 },
  circle: {
    width: 80,
    height: 80,
    borderRadius: 28,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { textAlign: 'center', marginTop: 6, color: COLORS.textLight },
});

import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import PressableScale from './PressableScale';
import { COLORS, RADIUS, SHADOW } from '../../theme';

type Props = {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'outline' | 'ghost';
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  style?: StyleProp<ViewStyle>;
};

const Button = ({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  icon,
  style,
}: Props) => {
  const primary = variant === 'primary';
  const color = primary ? COLORS.white : COLORS.primaryDark;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.base, styles[variant], primary && SHADOW.glow, style]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <View style={styles.row}>
          <Text style={[styles.text, { color }]}>{title}</Text>
          {icon ? <Ionicons name={icon} size={18} color={color} /> : null}
        </View>
      )}
    </PressableScale>
  );
};

export default Button;

const styles = StyleSheet.create({
  base: {
    height: 58,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primary: { backgroundColor: COLORS.primary },
  outline: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },
  ghost: { backgroundColor: COLORS.primarySoft },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { fontSize: 17, fontWeight: '700' },
});

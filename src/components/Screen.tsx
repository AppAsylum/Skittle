import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme';

type Props = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  bottom?: boolean;
};

// White page with the status bar and home indicator areas kept clear.
const Screen = ({ children, style, bottom }: Props) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.page,
        {
          paddingTop: insets.top + 6,
          paddingBottom: bottom ? insets.bottom : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

export default Screen;

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg },
});

import React, { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Shake } from './Motion';
import { COLORS, RADIUS } from '../../theme';

type Props = TextInputProps & {
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  error?: string | null;
  password?: boolean;
};

export type InputRef = React.ComponentRef<typeof TextInput>;

const Input = forwardRef<InputRef, Props>(
  ({ icon, error, password, multiline, style, ...rest }, ref) => {
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(true);
    return (
      <View>
        <Shake trigger={error}>
          <View
            style={[
              styles.field,
              multiline && styles.multi,
              focused && styles.focused,
              !!error && styles.error,
            ]}
          >
            {icon ? (
              <Ionicons
                name={icon}
                size={22}
                color={focused ? COLORS.primary : COLORS.textLight}
                style={multiline ? styles.multiIcon : null}
              />
            ) : null}
            <TextInput
              ref={ref}
              placeholderTextColor={COLORS.textLight}
              selectionColor={COLORS.primary}
              secureTextEntry={password && hidden}
              multiline={multiline}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              style={[styles.input, multiline && styles.inputMulti, style]}
              {...rest}
            />
            {password ? (
              <Pressable onPress={() => setHidden(h => !h)} hitSlop={10}>
                <Ionicons
                  name={hidden ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.textLight}
                />
              </Pressable>
            ) : null}
          </View>
        </Shake>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
    );
  },
);

export default Input;

const styles = StyleSheet.create({
  field: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xxl,
    borderCurve: 'continuous',
    paddingHorizontal: 18,
    backgroundColor: COLORS.white,
  },
  multi: {
    height: undefined,
    minHeight: 130,
    alignItems: 'flex-start',
    paddingVertical: 16,
  },
  multiIcon: { marginTop: 1 },
  focused: { borderColor: COLORS.primary },
  error: { borderColor: COLORS.rose },
  input: { flex: 1, fontSize: 16, color: COLORS.textDark, height: '100%' },
  inputMulti: {
    height: undefined,
    minHeight: 96,
    textAlignVertical: 'top',
    lineHeight: 22,
    paddingTop: 0,
  },
  errorText: { color: COLORS.rose, fontSize: 13, marginTop: 6, marginLeft: 6 },
});

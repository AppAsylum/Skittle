import React, { ForwardedRef } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  StyleProp,
  ViewStyle,
  TextInputProps,
} from "react-native";
import { theme } from "../constants/theme";
import { hp } from "../helpers/common";

type InputProps = TextInputProps & {
  containerStyles?: StyleProp<ViewStyle>;
  icon?: React.ReactNode;
  inputRef?: ForwardedRef<TextInput>;
};

const Input: React.FC<InputProps> = ({
  containerStyles,
  icon,
  inputRef,
  ...rest
}) => {
  return (
    <View style={[styles.container, containerStyles]}>
      {icon}
      <TextInput
        style={{ flex: 1 }}
        placeholderTextColor={theme.colors.textLight}
        ref={inputRef}
        {...rest}
      />
    </View>
  );
};

export default Input;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    height: hp(7.2),
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.4,
    borderColor: theme.colors.text,
    borderRadius: theme.radius.xxl,
    paddingHorizontal: 18,
    gap: 12,
  },
});

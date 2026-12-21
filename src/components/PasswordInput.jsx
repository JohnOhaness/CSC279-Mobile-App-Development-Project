import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { colors } from "../theme/colors";
import AppTextInput from "./AppTextInput";

// A password field with an eye button that shows or hides what was typed.
// Takes the same props as AppTextInput.
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrapper}>
      <AppTextInput
        {...props}
        secureTextEntry={!visible}
        style={[styles.input, props.style]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={visible ? "Hide password" : "Show password"}
        hitSlop={8}
        onPress={() => setVisible(!visible)}
        style={styles.toggle}
      >
        <Ionicons
          name={visible ? "eye-off-outline" : "eye-outline"}
          size={22}
          color={colors.textMuted}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { justifyContent: "center" },
  input: { paddingRight: 52 }, // room for the eye button
  toggle: {
    position: "absolute",
    right: 6,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});

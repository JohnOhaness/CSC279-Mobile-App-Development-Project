import { StyleSheet, TextInput } from "react-native";
import { colors } from "../theme/colors";

// error = true gives the field a red border, for a field the user needs to fix.
export default function AppTextInput(props) {
  return (
    <TextInput
      accessibilityLabel={props.accessibilityLabel}
      placeholder={props.placeholder}
      placeholderTextColor={colors.textMuted}
      keyboardType={props.keyboardType}
      secureTextEntry={props.secureTextEntry}
      onChangeText={props.onChangeText}
      onSubmitEditing={props.onSubmitEditing}
      value={props.value}
      autoCapitalize={props.autoCapitalize}
      autoComplete={props.autoComplete}
      autoCorrect={props.autoCorrect}
      aria-invalid={props.error ? true : undefined}
      style={[styles.input, props.error && styles.inputError, props.style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginVertical: 8,
    fontSize: 17,
    color: colors.text,
  },
  inputError: { borderColor: colors.status.dropped, borderWidth: 2 },
});

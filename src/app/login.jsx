import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import AppScreen from "../components/AppScreen";
import AppTextInput from "../components/AppTextInput";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/colors";

// The same rules the API checks with Zod when registering.
const passwordHint = "Use at least 8 characters, including a number and a symbol.";

// Quick checks before contacting the server, so mistakes are shown instantly.
// The API validates everything again, so these are only for a faster, clearer message.
function checkForm({ creating, email, password, confirmation }) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Enter a valid email address.";
  if (!password) return "Enter your password.";
  if (!creating) return "";
  const length = Array.from(password).length;
  if (length < 8) {
    const missing = 8 - length;
    return `Add ${missing} more ${missing === 1 ? "character" : "characters"} to your password.`;
  }
  if (length > 72) return "Use at most 72 characters for your password.";
  if (!/\p{N}/u.test(password)) return "Add a number to your password.";
  if (!/[\p{P}\p{S}]/u.test(password)) return "Add a symbol such as ! or # to your password.";
  if (password !== confirmation) return "Your passwords do not match.";
  return "";
}

export default function LoginScreen() {
  const { login, register, logoutReason, clearLogoutReason } = useAuth();
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  function switchMode() {
    setCreating(!creating);
    setPassword("");
    setConfirmation("");
    setError("");
  }

  async function submit() {
    if (submitting.current) return;
    const problem = checkForm({ creating, email, password, confirmation });
    setError(problem);
    if (problem) return;
    clearLogoutReason(); // replaced by this attempt's result
    submitting.current = true;
    setBusy(true);
    try {
      await (creating ? register : login)(email, password);
    } catch (e) {
      setError(e.message || "Could not access this account. Please try again.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <AppScreen safeTop centered>
      <View style={styles.panel}>
        <Text style={styles.brand}>GameLibrarian</Text>
        <View style={styles.form}>
          <Text accessibilityRole="header" style={styles.title}>
            {creating ? "Create an account" : "Sign in"}
          </Text>
          {logoutReason ? (
            <View accessibilityRole="alert" style={styles.notice}>
              <Text style={styles.noticeTitle}>You've been logged out</Text>
              <Text style={styles.noticeText}>{logoutReason}</Text>
            </View>
          ) : null}
          <Text style={styles.label}>Email</Text>
          <AppTextInput accessibilityLabel="Email" value={email} onChangeText={setEmail}
            autoComplete="email" autoCapitalize="none" autoCorrect={false}
            keyboardType="email-address" placeholder="you@example.com" />
          <Text style={styles.label}>Password</Text>
          <PasswordInput accessibilityLabel="Password" value={password} onChangeText={setPassword}
            autoComplete={creating ? "new-password" : "current-password"}
            autoCapitalize="none" autoCorrect={false} placeholder="Enter your password"
            onSubmitEditing={creating ? undefined : submit} />
          {creating && <>
            <Text style={styles.hint}>{passwordHint}</Text>
            <Text style={styles.label}>Confirm password</Text>
            <PasswordInput accessibilityLabel="Confirm password" value={confirmation}
              onChangeText={setConfirmation} autoComplete="new-password"
              autoCapitalize="none" autoCorrect={false} placeholder="Re-enter your password"
              onSubmitEditing={submit} />
          </>}
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <AppButton text={busy ? "Please wait..." : creating ? "Create account" : "Sign in"}
            disabled={busy} onPress={submit} style={styles.submit} />
        </View>
        {!creating && <Text style={styles.welcome}>Welcome back!</Text>}
        <Pressable accessibilityRole="button" disabled={busy} onPress={switchMode} style={styles.link}>
          <Text style={styles.linkText}>
            {creating ? "Already have an account? Sign in" : "New here? Create an account"}
          </Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  panel: { width: "100%", maxWidth: 440, alignSelf: "center" },
  brand: { color: colors.primaryLight, fontSize: 16, fontWeight: "700", marginBottom: 12 },
  form: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 18, padding: 20 },
  title: { color: colors.primary, fontSize: 28, fontWeight: "700", marginBottom: 12 },
  label: { color: colors.text, fontSize: 15, fontWeight: "600", marginTop: 8 },
  hint: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  error: { color: colors.status.dropped, marginVertical: 6 },
  submit: { marginTop: 16 },
  notice: {
    backgroundColor: colors.background,
    borderColor: colors.status.dropped,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  noticeTitle: { color: colors.status.dropped, fontWeight: "700", marginBottom: 2 },
  noticeText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  welcome: { color: colors.primary, textAlign: "center", fontSize: 19, fontWeight: "600", marginTop: 22 },
  link: { minHeight: 44, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  linkText: { color: colors.primaryLight, fontWeight: "600", textAlign: "center" },
});

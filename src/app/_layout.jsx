import { ActivityIndicator, Text } from "react-native";
import AppScreen from "../components/AppScreen";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { SettingsProvider, useSettings } from "../context/SettingsContext";
import { LibraryProvider } from "../library/LibraryContext";
import { colors } from "../theme/colors";

function RootNavigator() {
  const { isLoggedIn, loaded, error } = useAuth();
  const settings = useSettings();
  // Games load from the API inside each screen, which shows its own loading and error states.
  const storageError = error || settings.error;
  if (!loaded || !settings.loaded) {
    return <AppScreen centered>{storageError ? <Text>{storageError}</Text> : <ActivityIndicator color={colors.primary} />}</AppScreen>;
  }

  return (
    <>
    {storageError ? <Text accessibilityRole="alert">{storageError}</Text> : null}
    <Stack screenOptions={{ headerShown: false }}>
      {/* Only reachable when logged in */}
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="settings"
          options={{
            headerShown: true,
            title: "Settings",
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.primary,
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="game/[id]"
          options={{
            headerShown: true,
            title: "Game",
            headerBackTitle: "Back",
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.primary,
            headerShadowVisible: false,
          }}
        />
      </Stack.Protected>

      {/* Login lives outside the tabs, so no navbar is shown */}
      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
    </>
  );
}

function AccountLayout() {
  const { email, user } = useAuth();
  return (
    // Settings are device preferences (region, news language...), kept per account in local storage.
    <SettingsProvider key={email} storageKey={"appSettings:" + email}>
      {/* key: switching accounts starts a fresh library state for the new user */}
      <LibraryProvider key={user?.id ?? "guest"}>
        <StatusBar style="dark" />
        <RootNavigator />
      </LibraryProvider>
    </SettingsProvider>
  );
}

export default function RootLayout() {
  return <AuthProvider><AccountLayout /></AuthProvider>;
}

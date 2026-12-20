import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// The login token is kept in the phone's encrypted storage (Keychain / Keystore) so the
// user stays logged in after restarting the app. SecureStore doesn't exist on the web,
// so the web build falls back to AsyncStorage.
const KEY = "authSession";
const useSecureStore = Platform.OS !== "web";

// Returns { token, user } or null.
export async function loadSession() {
  const raw = useSecureStore
    ? await SecureStore.getItemAsync(KEY)
    : await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw);
    return session?.token && session?.user ? session : null;
  } catch {
    return null;
  }
}

export async function saveSession(session) {
  const raw = JSON.stringify(session);
  if (useSecureStore) await SecureStore.setItemAsync(KEY, raw);
  else await AsyncStorage.setItem(KEY, raw);
}

export async function clearSession() {
  if (useSecureStore) await SecureStore.deleteItemAsync(KEY);
  else await AsyncStorage.removeItem(KEY);
}

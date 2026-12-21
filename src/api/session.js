import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEY = "authSession";
const useSecureStore = Platform.OS !== "web";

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

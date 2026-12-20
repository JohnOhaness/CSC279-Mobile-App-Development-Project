import Constants from "expo-constants";
import { Platform } from "react-native";

const API_PORT = 4000;

// Works out where the Express backend is.
// 1. EXPO_PUBLIC_API_URL from .env always wins, e.g. http://192.168.1.20:4000/api
// 2. Otherwise use the computer running the Expo dev server (the address Expo Go
//    connected to), so a phone on the same Wi-Fi finds the backend automatically.
// 3. Fall back to localhost (10.0.2.2 is the computer as seen from the Android emulator).
function resolveApiUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, "");

  const devHost = Constants.expoConfig?.hostUri?.split(":")[0];
  if (devHost) return `http://${devHost}:${API_PORT}/api`;

  const localhost = Platform.OS === "android" ? "10.0.2.2" : "localhost";
  return `http://${localhost}:${API_PORT}/api`;
}

export const API_URL = resolveApiUrl();

import Constants from "expo-constants";
import { Platform } from "react-native";

const API_PORT = 4000;

// Works out where the Express backend is.
// 1. EXPO_PUBLIC_API_URL from .env always wins, e.g. http://192.168.1.20:4000/api
// 2. Otherwise use the computer running the Expo dev server (the address Expo Go
//    connected to), so a phone on the same Wi-Fi finds the backend automatically.
// 3. Fall back to localhost (10.0.2.2 is the computer as seen from the Android emulator).
// Returns the address and where it came from (shown in Settings > Connection).
function resolveApiUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return { url: fromEnv.replace(/\/+$/, ""), source: "EXPO_PUBLIC_API_URL in .env" };

  const devHost = Constants.expoConfig?.hostUri?.split(":")[0];
  if (devHost) {
    return { url: `http://${devHost}:${API_PORT}/api`, source: "The computer running Expo" };
  }

  const localhost = Platform.OS === "android" ? "10.0.2.2" : "localhost";
  return { url: `http://${localhost}:${API_PORT}/api`, source: "Default (this computer)" };
}

const resolved = resolveApiUrl();
export const API_URL = resolved.url;
export const API_URL_SOURCE = resolved.source;

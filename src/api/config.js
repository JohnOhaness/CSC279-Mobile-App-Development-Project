import Constants from "expo-constants";
import { Platform } from "react-native";

const API_PORT = 4000;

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

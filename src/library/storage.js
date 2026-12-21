import AsyncStorage from "@react-native-async-storage/async-storage";

let pendingWrite = Promise.resolve();

export function saveLocalValue(key, value) {
  const json = JSON.stringify(value);
  const write = pendingWrite.then(() => AsyncStorage.setItem(key, json));
  pendingWrite = write.catch(() => {});
  return write;
}

export async function loadLocalValue(key) {
  await pendingWrite;
  const raw = await AsyncStorage.getItem(key);
  return raw === null ? null : JSON.parse(raw);
}

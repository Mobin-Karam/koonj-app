import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "has_seen_intro_v1";

export async function getHasSeenIntro() {
  const value = await AsyncStorage.getItem(KEY);
  return value === "1";
}

export async function setHasSeenIntro() {
  await AsyncStorage.setItem(KEY, "1");
}


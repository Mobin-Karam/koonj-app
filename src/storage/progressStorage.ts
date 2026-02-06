import AsyncStorage from "@react-native-async-storage/async-storage";

type GameProgress = {
  gameId: string;
  // Map index -> highest unlocked step order (inclusive)
  unlockedByMap: Record<string, number>;
};

function key(userId: string, gameId: string) {
  return `progress:${userId}:${gameId}`;
}

export async function getGameProgress(userId: string, gameId: string): Promise<GameProgress> {
  const raw = await AsyncStorage.getItem(key(userId, gameId));
  if (!raw) return { gameId, unlockedByMap: {} };

  try {
    return JSON.parse(raw) as GameProgress;
  } catch {
    return { gameId, unlockedByMap: {} };
  }
}

export async function setUnlockedStep(
  userId: string,
  gameId: string,
  mapIndex: number,
  unlockedStepOrder: number
) {
  const current = await getGameProgress(userId, gameId);
  const existing = current.unlockedByMap[String(mapIndex)] ?? 0;
  const next = Math.max(existing, unlockedStepOrder);

  const updated: GameProgress = {
    ...current,
    unlockedByMap: { ...current.unlockedByMap, [String(mapIndex)]: next }
  };

  await AsyncStorage.setItem(key(userId, gameId), JSON.stringify(updated));
  return updated;
}


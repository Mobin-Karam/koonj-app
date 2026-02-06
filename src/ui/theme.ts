import { useMemo } from "react";

import { useThemeMode } from "../context/ThemeContext";
import { darkPalette, lightPalette } from "./palette";

export function useAppTheme() {
  const { isDark } = useThemeMode();
  const colors = useMemo(() => (isDark ? darkPalette : lightPalette), [isDark]);
  return { isDark, colors } as const;
}


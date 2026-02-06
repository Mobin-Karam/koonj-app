import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import type { Lang } from "../i18n/translations";
import { t as translate } from "../i18n/translations";
import { setRtlOverride } from "../ui/rtl";

type LanguageContextValue = {
  loading: boolean;
  lang: Lang;
  isRTL: boolean;
  setLang: (lang: Lang) => Promise<void>;
  t: (key: string, params?: Record<string, string | number>) => string;
};

const KEY = "lang_v1";

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(KEY);
        if (stored === "en" || stored === "fa") setLangState(stored);
      } catch {
        // Best effort: default to English.
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const isRTL = lang === "fa";

  useEffect(() => {
    setRtlOverride(isRTL);
  }, [isRTL]);

  const setLang = useCallback(async (next: Lang) => {
    setLangState(next);
    try {
      await AsyncStorage.setItem(KEY, next);
    } catch {
      // Ignore storage failures; UI still updates.
    }
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => translate(lang, key, params),
    [lang]
  );

  const value = useMemo(() => ({ loading, lang, isRTL, setLang, t }), [loading, lang, isRTL, setLang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useI18n must be used within LanguageProvider");
  return ctx;
}


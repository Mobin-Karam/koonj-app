import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getHasSeenIntro, setHasSeenIntro } from "../storage/introStorage";

type IntroContextValue = {
  loading: boolean;
  hasSeenIntro: boolean;
  markSeen: () => Promise<void>;
};

const IntroContext = createContext<IntroContextValue | null>(null);

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [hasSeen, setHasSeen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const v = await getHasSeenIntro();
        setHasSeen(v);
      } catch {
        // If storage fails on a specific device, don't crash the whole app.
        setHasSeen(false);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const markSeen = useCallback(async () => {
    await setHasSeenIntro();
    setHasSeen(true);
  }, []);

  const value = useMemo(() => ({ loading, hasSeenIntro: hasSeen, markSeen }), [loading, hasSeen, markSeen]);
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>;
}

export function useIntro() {
  const ctx = useContext(IntroContext);
  if (!ctx) throw new Error("useIntro must be used within IntroProvider");
  return ctx;
}

import { useNavigation } from "@react-navigation/native";
import React, { useCallback, useMemo, useRef } from "react";
import { View } from "react-native";
import { PanGestureHandler, State } from "react-native-gesture-handler";

import { useI18n } from "../context/LanguageContext";
import type { AppTabsParamList } from "../navigation/types";

const TAB_ORDER: (keyof AppTabsParamList)[] = [
  "HubTab",
  "GamesTab",
  "CommunityTab",
  "SettingsTab",
  "NotificationsTab",
  "ProfileTab"
];

export function TabSwipeContainer({
  current,
  children
}: {
  current: keyof AppTabsParamList;
  children: React.ReactNode;
}) {
  const navigation = useNavigation<any>();
  const i18n = useI18n();
  const lastNavAt = useRef(0);

  const index = useMemo(() => TAB_ORDER.indexOf(current), [current]);

  const navigateTo = useCallback(
    (tab: keyof AppTabsParamList) => {
      // navigate() will bubble to the parent navigator (tabs) even when called from inside a nested stack.
      navigation.navigate(tab as any);
    },
    [navigation]
  );

  const onStateChange = useCallback(
    (e: any) => {
      if (e?.nativeEvent?.state !== State.END) return;

      const now = Date.now();
      if (now - lastNavAt.current < 600) return;

      const tx = Number(e?.nativeEvent?.translationX ?? 0);
      const vx = Number(e?.nativeEvent?.velocityX ?? 0);

      const absTx = Math.abs(tx);
      const absVx = Math.abs(vx);

      // Avoid accidental switches while scrolling vertically.
      if (absTx < 80 && absVx < 800) return;

      const swipeLeft = tx < 0;

      // LTR: swipe left => next tab, swipe right => previous tab
      // RTL: swipe left => previous tab, swipe right => next tab
      const step = i18n.isRTL ? (swipeLeft ? -1 : 1) : swipeLeft ? 1 : -1;

      const nextIndex = index + step;
      if (nextIndex < 0 || nextIndex >= TAB_ORDER.length) return;

      const nextTab = TAB_ORDER[nextIndex];
      if (!nextTab) return;

      lastNavAt.current = now;
      navigateTo(nextTab);
    },
    [i18n.isRTL, index, navigateTo]
  );

  if (index < 0) return <View style={{ flex: 1 }}>{children}</View>;

  return (
    <PanGestureHandler
      onHandlerStateChange={onStateChange}
      activeOffsetX={[-25, 25]}
      failOffsetY={[-25, 25]}
    >
      <View style={{ flex: 1 }}>{children}</View>
    </PanGestureHandler>
  );
}


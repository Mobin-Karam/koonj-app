import { I18nManager } from "react-native";

let rtlOverride: boolean | null = null;

export function setRtlOverride(isRTL: boolean | null) {
  rtlOverride = typeof isRTL === "boolean" ? isRTL : null;
}

function getIsRTL() {
  return rtlOverride ?? I18nManager.isRTL;
}

export const rtl = {
  get isRTL() {
    return getIsRTL();
  },
  get writingDirection() {
    return (getIsRTL() ? "rtl" : "ltr") as "rtl" | "ltr";
  },
  get textAlign() {
    return (getIsRTL() ? "right" : "left") as "right" | "left";
  },
  get row() {
    return (getIsRTL() ? "row-reverse" : "row") as "row" | "row-reverse";
  }
};

export function rtlTextStyle() {
  const isRTL = getIsRTL();
  return { writingDirection: isRTL ? "rtl" : "ltr", textAlign: isRTL ? "right" : "left" } as const;
}

export function rtlRowStyle() {
  return { flexDirection: getIsRTL() ? "row-reverse" : "row" } as const;
}

import React, { useMemo, useRef, useState } from "react";
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from "react-native";

import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { useIntro } from "../context/IntroContext";
import { useI18n } from "../context/LanguageContext";
import { rtlTextStyle } from "../ui/rtl";
import { useAppTheme } from "../ui/theme";

type Slide = { title: string; body: string };

export function IntroScreen() {
  const intro = useIntro();
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const slides = useMemo<Slide[]>(
    () => [
      {
        title: i18n.t("intro.slides.s1Title"),
        body: i18n.t("intro.slides.s1Body")
      },
      {
        title: i18n.t("intro.slides.s2Title"),
        body: i18n.t("intro.slides.s2Body")
      },
      {
        title: i18n.t("intro.slides.s3Title"),
        body: i18n.t("intro.slides.s3Body")
      }
    ],
    [i18n.lang]
  );

  const isLast = index === slides.length - 1;

  return (
    <Screen style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.brand, { color: colors.text }, rtlTextStyle()]}>{i18n.t("common.appName")}</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }, rtlTextStyle()]}>{i18n.t("intro.subtitle")}</Text>

        <View style={styles.langRow}>
          <Text style={[styles.langLabel, { color: colors.textMuted }, rtlTextStyle()]}>{i18n.t("intro.language")}</Text>
          <View style={styles.langButtons}>
            <Button
              label={i18n.t("intro.english")}
              variant={i18n.lang === "en" ? "primary" : "secondary"}
              onPress={() => void i18n.setLang("en")}
              style={styles.langBtn}
            />
            <Button
              label={i18n.t("intro.persian")}
              variant={i18n.lang === "fa" ? "primary" : "secondary"}
              onPress={() => void i18n.setLang("fa")}
              style={styles.langBtn}
            />
          </View>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onScrollToIndexFailed={({ index: failedIndex }) => {
          // If the next slide isn't measured yet (common on slower devices),
          // retry after a short delay instead of crashing the app.
          setTimeout(() => {
            listRef.current?.scrollToIndex({ index: failedIndex, animated: true });
          }, 200);
        }}
        keyExtractor={(item) => item.title}
        onMomentumScrollEnd={(e) => {
          const nextIndex = Math.round(e.nativeEvent.contentOffset.x / width);
          setIndex(nextIndex);
        }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <Text style={[styles.title, { color: colors.text }, rtlTextStyle()]}>{item.title}</Text>
            <Text style={[styles.body, { color: colors.textMuted }, rtlTextStyle()]}>{item.body}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: colors.border },
                i === index ? [styles.dotActive, { backgroundColor: colors.primary }] : null
              ]}
            />
          ))}
        </View>

        <Button
          label={isLast ? i18n.t("intro.getStarted") : i18n.t("intro.next")}
          onPress={async () => {
            if (isLast) {
              await intro.markSeen();
              return;
            }

            const next = Math.min(slides.length - 1, index + 1);
            listRef.current?.scrollToIndex({ index: next, animated: true });
            setIndex(next);
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 0, paddingVertical: 0 },
  header: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 12 },
  brand: { fontSize: 28, fontWeight: "900" },
  subtitle: { marginTop: 4, color: "#444", fontWeight: "600" },
  langRow: { marginTop: 12, gap: 10 },
  langLabel: { fontWeight: "800" },
  langButtons: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  langBtn: { flexGrow: 1 },
  slide: { paddingHorizontal: 16, paddingVertical: 24, gap: 12 },
  title: { fontSize: 22, fontWeight: "900" },
  body: { fontSize: 16, lineHeight: 22, color: "#333" },
  footer: { padding: 16, gap: 14 },
  dots: { flexDirection: "row", gap: 8, justifyContent: "center" },
  dot: { width: 8, height: 8, borderRadius: 999, backgroundColor: "#D1D5DB" },
  dotActive: { backgroundColor: "#0B5FFF", width: 18 }
});

import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "./Button";
import { Screen } from "./Screen";
import { lightPalette } from "../ui/palette";

type State = { error: Error | null };

export class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(err: unknown) {
    const error = err instanceof Error ? err : new Error("Unexpected error");
    return { error };
  }

  componentDidCatch(error: unknown) {
    // In release builds, this helps avoid a hard crash from render errors.
    // eslint-disable-next-line no-console
    console.error("AppErrorBoundary caught:", error);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    // Error boundaries can't use hooks; we fall back to a safe light theme.
    const palette = lightPalette;

    return (
      <Screen>
        <View style={[styles.card, { borderColor: palette.dangerBorder, backgroundColor: palette.dangerSoft }]}>
          <Text style={[styles.title, { color: palette.danger }]}>Something went wrong</Text>
          <Text style={[styles.message, { color: palette.text }]}>{this.state.error.message}</Text>
          <Button label="Try again" onPress={this.reset} />
        </View>
      </Screen>
    );
  }
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 10
  },
  title: { fontSize: 16, fontWeight: "900" },
  message: { fontWeight: "800" }
});

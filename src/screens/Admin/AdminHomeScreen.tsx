import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "../../components/Button";
import { Screen } from "../../components/Screen";
import { useAuth } from "../../context/AuthContext";
import type { ProfileStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<ProfileStackParamList, "AdminHome">;

export function AdminHomeScreen({ navigation }: Props) {
  const auth = useAuth();

  if (!auth.isAuthenticated || auth.user?.role !== "admin") {
    return (
      <Screen>
        <Text style={styles.title}>Admin</Text>
        <Text style={styles.note}>Admin access required.</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>Admin Panel</Text>
      <Text style={styles.subtitle}>
        Create hub categories and games so players have something to explore and
        play.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Content</Text>
        <Button
          label="Manage Categories"
          onPress={() => navigation.navigate("AdminCategories")}
        />
        <Button
          label="Manage Games"
          onPress={() => navigation.navigate("AdminGames")}
        />
      </View>

      <View style={styles.cardAlt}>
        <Text style={styles.cardTitle}>Tip</Text>
        <Text style={styles.tipText}>
          Create categories first, then create games and attach maps/steps.
          Games will appear under the Games tab and can be filtered via the Hub.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: "900" },
  subtitle: { marginTop: 8, color: "#444", fontWeight: "600" },
  note: { marginTop: 10, color: "#444", fontWeight: "700" },
  card: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
    gap: 10,
  },
  cardAlt: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#DBEAFE",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "#EFF6FF",
    gap: 10,
  },
  cardTitle: { fontWeight: "900", fontSize: 16 },
  tipText: { color: "#1E3A8A", fontWeight: "700", lineHeight: 20 },
});

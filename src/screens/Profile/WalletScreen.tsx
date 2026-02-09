import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import * as billingApi from "../../api/billing";
import { Button } from "../../components/Button";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/LanguageContext";
import type { CoinProduct, CoinTransaction } from "../../types/api";
import { useAppTheme } from "../../ui/theme";

export function WalletScreen() {
  const { isAuthenticated } = useAuth();
  const i18n = useI18n();
  const { colors } = useAppTheme();

  const [balance, setBalance] = useState<number>(0);
  const [products, setProducts] = useState<CoinProduct[]>([]);
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [txCursor, setTxCursor] = useState<string | null>(null);
  const [, setLoading] = useState(false);
  const [txLoading, setTxLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<CoinProduct | null>(
    null,
  );
  const [developerPayload, setDeveloperPayload] = useState<string>("");
  const [purchaseToken, setPurchaseToken] = useState<string>("");
  const [verifyLoading, setVerifyLoading] = useState(false);

  const [spendAmount, setSpendAmount] = useState<string>("10");
  const [spendItemId, setSpendItemId] = useState<string>("");
  const [itemType, setItemType] = useState<"consumable" | "non_consumable">(
    "consumable",
  );
  const [spendLoading, setSpendLoading] = useState(false);

  const canUse = isAuthenticated;

  const loadBasics = useMemo(
    () => async () => {
      setLoading(true);
      setError(null);
      try {
        const [b, p] = await Promise.all([
          billingApi.getWallet(),
          billingApi.listProducts(),
        ]);
        setBalance(b);
        setProducts(p);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load wallet");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const loadTransactions = useCallback(
    async (cursor?: string | null) => {
      if (!canUse) return;
      setTxLoading(true);
      setError(null);
      try {
        const res = await billingApi.listTransactions({
          limit: 20,
          cursor: cursor ?? undefined,
        });
        setTransactions((prev) =>
          cursor ? [...prev, ...res.items] : res.items,
        );
        setTxCursor(res.nextCursor);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load transactions");
      } finally {
        setTxLoading(false);
      }
    },
    [canUse],
  );

  useEffect(() => {
    if (canUse) {
      void loadBasics();
      void loadTransactions();
    }
  }, [canUse, loadBasics, loadTransactions]);

  const requestPayload = async (product: CoinProduct) => {
    setError(null);
    setVerifyLoading(true);
    try {
      const res = await billingApi.createBazaarIntent(product.id);
      setSelectedProduct(product);
      setDeveloperPayload(res.developerPayload);
    } catch (e: any) {
      setError(e?.message ?? "Failed to create payload");
    } finally {
      setVerifyLoading(false);
    }
  };

  const verifyPurchase = async () => {
    if (!selectedProduct || !developerPayload || !purchaseToken) return;
    setVerifyLoading(true);
    setError(null);
    try {
      const res = await billingApi.verifyBazaarPurchase({
        productId: selectedProduct.id,
        purchaseToken,
        developerPayload,
      });
      setBalance(res.balance);
      await loadTransactions();
    } catch (e: any) {
      setError(e?.message ?? "Failed to verify purchase");
    } finally {
      setVerifyLoading(false);
    }
  };

  const spendCoins = async () => {
    const amount = parseInt(spendAmount, 10);
    if (!Number.isFinite(amount) || amount <= 0) return;
    setSpendLoading(true);
    setError(null);
    try {
      const res = await billingApi.spendCoins({
        amount,
        reason: i18n.t("wallet.spend"),
        itemId: spendItemId || undefined,
        itemType,
      });
      setBalance(res.balance);
      await loadTransactions();
    } catch (e: any) {
      setError(e?.message ?? "Failed to spend coins");
    } finally {
      setSpendLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>
          {i18n.t("wallet.title")}
        </Text>
        {error ? (
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
        ) : null}
        <View
          style={[
            styles.card,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {i18n.t("wallet.balance")}
            </Text>
            <Button
              label={i18n.t("wallet.refresh")}
              variant="secondary"
              onPress={() => void loadBasics()}
            />
          </View>
          <Text style={[styles.balance, { color: colors.text }]}>
            {balance}
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {i18n.t("wallet.products")}
        </Text>
        <View style={{ gap: 10 }}>
          {products.map((p) => (
            <View
              key={p.id}
              style={[
                styles.card,
                { borderColor: colors.border, backgroundColor: colors.surface },
              ]}
            >
              <Text style={[styles.itemTitle, { color: colors.text }]}>
                {p.title}
              </Text>
              <Text style={{ color: colors.textMuted }}>
                {p.coins} coins • {p.price}
              </Text>
              <Button
                label={i18n.t("wallet.getPayload")}
                variant="secondary"
                onPress={() => void requestPayload(p)}
              />
            </View>
          ))}
        </View>

        {selectedProduct ? (
          <View
            style={[
              styles.card,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {selectedProduct.title}
            </Text>
            <TextField
              label={i18n.t("wallet.payload")}
              value={developerPayload}
              onChangeText={setDeveloperPayload}
            />
            <TextField
              label={i18n.t("wallet.purchaseToken")}
              value={purchaseToken}
              onChangeText={setPurchaseToken}
              autoCapitalize="none"
            />
            <Button
              label={
                verifyLoading
                  ? i18n.t("wallet.verifying")
                  : i18n.t("wallet.verifyPurchase")
              }
              disabled={!developerPayload || !purchaseToken || verifyLoading}
              onPress={() => void verifyPurchase()}
            />
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {i18n.t("wallet.spend")}
        </Text>
        <View
          style={[
            styles.card,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <TextField
            label={i18n.t("wallet.amount")}
            value={spendAmount}
            onChangeText={setSpendAmount}
            keyboardType="number-pad"
          />
          <TextField
            label={i18n.t("wallet.itemId")}
            value={spendItemId}
            onChangeText={setSpendItemId}
          />
          <View style={styles.row}>
            <Button
              label={i18n.t("wallet.consumable")}
              variant={itemType === "consumable" ? "primary" : "secondary"}
              onPress={() => setItemType("consumable")}
            />
            <Button
              label={i18n.t("wallet.nonConsumable")}
              variant={itemType === "non_consumable" ? "primary" : "secondary"}
              onPress={() => setItemType("non_consumable")}
            />
          </View>
          <Button
            label={
              spendLoading ? i18n.t("wallet.spending") : i18n.t("wallet.spend")
            }
            disabled={spendLoading}
            onPress={() => void spendCoins()}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {i18n.t("wallet.transactions")}
        </Text>
        <View style={{ gap: 10 }}>
          {transactions.length === 0 ? (
            <Text style={{ color: colors.textMuted }}>
              {i18n.t("wallet.noTransactions")}
            </Text>
          ) : (
            transactions.map((tx) => (
              <View
                key={tx.id}
                style={[
                  styles.card,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                  },
                ]}
              >
                <Text style={[styles.itemTitle, { color: colors.text }]}>
                  {tx.type} {tx.amount > 0 ? "+" : ""}
                  {tx.amount}
                </Text>
                <Text style={{ color: colors.textMuted }}>
                  {tx.description ??
                    tx.productId ??
                    tx.orderId ??
                    tx.purchaseToken ??
                    ""}
                </Text>
                <Text style={{ color: colors.textMuted }}>
                  {tx.createdAt ?? ""}
                </Text>
              </View>
            ))
          )}
        </View>
        {txCursor ? (
          <Button
            label={
              txLoading
                ? i18n.t("common.loading")
                : (i18n.t("common.loadMore") ?? "Load more")
            }
            variant="secondary"
            onPress={() => void loadTransactions(txCursor)}
            disabled={txLoading}
            style={{ marginTop: 8 }}
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12, paddingBottom: 24 },
  title: { fontSize: 22, fontWeight: "900" },
  sectionTitle: { fontSize: 16, fontWeight: "900" },
  balance: { fontSize: 32, fontWeight: "900" },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 10 },
  row: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemTitle: { fontWeight: "900" },
  error: { marginVertical: 8, fontWeight: "700" },
});

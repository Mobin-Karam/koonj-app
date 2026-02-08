import { api } from "./client";
import type { CoinProduct, CoinTransaction } from "../types/api";

export async function listProducts() {
  const res = await api.get<{ products: CoinProduct[] }>("/billing/products");
  return res.data.products;
}

export async function createBazaarIntent(productId: string) {
  const res = await api.post<{ developerPayload: string; expiresAt: string }>("/billing/bazaar/intent", { productId });
  return res.data;
}

export async function verifyBazaarPurchase(input: {
  productId: string;
  purchaseToken: string;
  developerPayload: string;
}) {
  const res = await api.post<{ ok: boolean; coinsAdded: number; balance: number; alreadyProcessed?: boolean }>(
    "/billing/bazaar/verify",
    input
  );
  return res.data;
}

export async function getWallet() {
  const res = await api.get<{ balance: number }>("/billing/wallet");
  return res.data.balance;
}

export async function spendCoins(input: {
  amount: number;
  reason?: string;
  itemId?: string;
  itemType?: "consumable" | "non_consumable";
  meta?: Record<string, any>;
}) {
  const res = await api.post<{ ok: boolean; balance: number }>("/billing/spend", input);
  return res.data;
}

export async function listTransactions(params?: { limit?: number; cursor?: string }) {
  const res = await api.get<{ items: CoinTransaction[]; hasMore: boolean; nextCursor: string | null }>(
    "/billing/transactions",
    { params }
  );
  return res.data;
}

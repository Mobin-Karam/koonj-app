import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import * as authApi from "../api/auth";
import { setAuthToken } from "../api/client";
import type { ApiError } from "../api/client";
import type { User } from "../types/api";
import { clearToken, getToken, setToken } from "../storage/tokenStorage";

type AuthContextValue = {
  initializing: boolean;
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  lastError: ApiError | null;
  signIn: (params: { identifier: string; password: string }) => Promise<void>;
  signUp: (params: { email: string; username: string; password: string }) => Promise<void>;
  signInWithGoogle: (params: { idToken: string }) => Promise<void>;
  requestOtp: (phone: string) => Promise<{ expiresInSeconds: number }>;
  verifyOtp: (params: { phone: string; code: string; email?: string; username?: string }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setUser: (user: User | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [initializing, setInitializing] = useState(true);
  const [tokenState, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [lastError, setLastError] = useState<ApiError | null>(null);

  const bootstrap = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) {
        setAuthToken(null);
        setTokenState(null);
        setUser(null);
        return;
      }

      setAuthToken(token);
      setTokenState(token);

      const u = await authApi.profile();
      setUser(u);
    } catch (err) {
      setLastError(err as ApiError);
      await clearToken();
      setAuthToken(null);
      setTokenState(null);
      setUser(null);
    } finally {
      setInitializing(false);
    }
  }, []);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const signIn = useCallback(async (params: { identifier: string; password: string }) => {
    setLastError(null);
    const { token, user } = await authApi.login(params);
    await setToken(token);
    setAuthToken(token);
    setTokenState(token);
    setUser(user);
  }, []);

  const signUp = useCallback(async (params: { email: string; username: string; password: string }) => {
    setLastError(null);
    const { token, user } = await authApi.register(params);
    await setToken(token);
    setAuthToken(token);
    setTokenState(token);
    setUser(user);
  }, []);

  const signInWithGoogle = useCallback(async (params: { idToken: string }) => {
    setLastError(null);
    const { token, user } = await authApi.loginWithGoogle(params);
    await setToken(token);
    setAuthToken(token);
    setTokenState(token);
    setUser(user);
  }, []);

  const requestOtp = useCallback(async (phone: string) => {
    setLastError(null);
    const { expiresInSeconds } = await authApi.requestOtp({ phone });
    return { expiresInSeconds };
  }, []);

  const verifyOtp = useCallback(async (params: { phone: string; code: string; email?: string; username?: string }) => {
    setLastError(null);
    const { token, user } = await authApi.verifyOtp(params);
    await setToken(token);
    setAuthToken(token);
    setTokenState(token);
    setUser(user);
  }, []);

  const signOut = useCallback(async () => {
    setLastError(null);
    await clearToken();
    setAuthToken(null);
    setTokenState(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!tokenState) return;
    setLastError(null);
    const u = await authApi.profile();
    setUser(u);
  }, [tokenState]);

  const value = useMemo<AuthContextValue>(
    () => ({
      initializing,
      token: tokenState,
      user,
      isAuthenticated: Boolean(tokenState && user),
      lastError,
      signIn,
      signUp,
      signInWithGoogle,
      requestOtp,
      verifyOtp,
      signOut,
      refreshProfile,
      setUser
    }),
    [initializing, tokenState, user, lastError, signIn, signUp, signInWithGoogle, requestOtp, verifyOtp, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

import { api } from "./client";
import type { User } from "../types/api";

export async function register(params: { email: string; username: string; password: string }) {
  const res = await api.post<{ token: string; user: User }>("/auth/register", params);
  return res.data;
}

export async function login(params: { identifier: string; password: string }) {
  const res = await api.post<{ token: string; user: User }>("/auth/login", params);
  return res.data;
}

export async function loginWithGoogle(params: { idToken: string }) {
  const res = await api.post<{ token: string; user: User }>("/auth/login/google", params);
  return res.data;
}

export async function requestOtp(params: { phone: string }) {
  const res = await api.post<{ ok: true; expiresInSeconds: number }>("/auth/otp/request", params);
  return res.data;
}

export async function verifyOtp(params: { phone: string; code: string; email?: string; username?: string }) {
  const res = await api.post<{ token: string; user: User }>("/auth/otp/verify", params);
  return res.data;
}

export async function profile() {
  const res = await api.get<{ user: User }>("/auth/profile");
  return res.data.user;
}

export async function remindUsername(params: { email: string }) {
  const res = await api.post<{ ok: true }>("/auth/username/remind", params);
  return res.data;
}

export async function forgotPassword(params: { identifier: string }) {
  const res = await api.post<{ ok: true }>("/auth/password/forgot", params);
  return res.data;
}

export async function resetPassword(params: { token: string; newPassword: string }) {
  const res = await api.post<{ ok: true }>("/auth/password/reset", params);
  return res.data;
}

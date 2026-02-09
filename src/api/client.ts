import axios, { AxiosError } from "axios";

import { env } from "../config/env";
import { setupMockApi } from "../mocks";
import type { ApiErrorResponse } from "../types/api";

export type ApiError = {
  message: string;
  status?: number;
  details?: unknown;
};

export const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
});

if (env.useMocks) {
  setupMockApi(api);
  api.defaults.headers.common["X-Mock-Enabled"] = "true";
}

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError<ApiErrorResponse>) => {
    const status = err.response?.status;
    const data: any = err.response?.data;

    let message =
      data?.error?.message ??
      (typeof err.message === "string" ? err.message : "Request failed");

    const details = data?.error?.details ?? data?.error?.issues;

    // Make Zod-style validation errors actionable in the UI.
    if (
      message === "Validation failed" &&
      Array.isArray(data?.error?.issues) &&
      data.error.issues.length
    ) {
      const first = data.error.issues[0];
      const path = Array.isArray(first?.path)
        ? first.path.filter(Boolean).join(".")
        : "";
      const issueMsg =
        typeof first?.message === "string" ? first.message : "Invalid request";
      message = path
        ? `Validation failed: ${path} - ${issueMsg}`
        : `Validation failed: ${issueMsg}`;
    }

    const apiErr: ApiError = { message, status, details };
    return Promise.reject(apiErr);
  },
);

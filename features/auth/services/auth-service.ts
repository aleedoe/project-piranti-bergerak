import { apiClient } from "@/lib/api/client";
import type { AuthUser } from "@/types";
import type { AuthTokenResponse, LoginPayload } from "@/features/auth/types";

export const authService = {
  login: (payload: LoginPayload) =>
    apiClient.post<AuthTokenResponse>("/auth/login", payload),

  me: () => apiClient.get<AuthUser>("/auth/me"),
};

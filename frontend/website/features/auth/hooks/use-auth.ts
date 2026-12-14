"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { setSession } from "@/lib/auth/session";
import { ApiError } from "@/lib/api/client";
import { authService } from "@/features/auth/services/auth-service";
import { validateLoginForm } from "@/features/auth/schemas/login-schema";
import type { LoginPayload } from "@/features/auth/types";

export function useAuth() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function login(payload: LoginPayload) {
    setError(null);
    const validationError = validateLoginForm(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const res = await authService.login(payload);
      if (res.user.role !== "lecturer") {
        setError(
          "This web portal is reserved for lecturers. Students should use the mobile app."
        );
        return;
      }
      setSession(res.access_token, res.user);
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          "Unable to reach the backend server. Ensure FastAPI is running on port 8000."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return { login, loading, error };
}

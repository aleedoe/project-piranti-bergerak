import type { LoginPayload } from "@/features/auth/types";

export function validateLoginForm(payload: LoginPayload): string | null {
  if (!payload.email.trim() || !payload.email.includes("@")) {
    return "Please enter a valid campus email address.";
  }
  if (payload.password.length < 4) {
    return "Password must be at least 4 characters.";
  }
  return null;
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export type AuthErrorCode =
  | "email_not_confirmed"
  | "invalid_credentials"
  | "other";
export type AuthState =
  | { error: string; code?: AuthErrorCode; email?: string }
  | { resent: true }
  | null;

export async function signInAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("redirect") ?? "/dashboard");

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // Supabase retorna code "email_not_confirmed" quando a senha bate mas o
    // email não foi validado. Quando a senha está errada vem "invalid_credentials".
    const code: AuthErrorCode =
      error.code === "email_not_confirmed"
        ? "email_not_confirmed"
        : error.code === "invalid_credentials"
          ? "invalid_credentials"
          : "other";
    return { error: error.message, code, email };
  }

  revalidatePath("/", "layout");
  redirect(redirectTo);
}

export async function signUpAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("displayName") ?? "");

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/auth/callback`,
    },
  });
  if (error) return { error: error.message, code: "other" };

  revalidatePath("/", "layout");
  redirect(`/login?signup=check-email&email=${encodeURIComponent(email)}`);
}

export async function resendConfirmationAction(
  email: string,
): Promise<AuthState> {
  if (!email) return { error: "email required", code: "other" };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/auth/callback`,
    },
  });
  if (error) return { error: error.message, code: "other" };
  return { resent: true };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function requestPasswordResetAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${appUrl}/auth/callback?next=/reset-password`,
  });
  if (error) return { error: error.message, code: "other" };

  redirect(`/forgot-password?sent=1&email=${encodeURIComponent(email)}`);
}

export async function updatePasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password !== confirm) return { error: "mismatch", code: "other" };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message, code: "other" };

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

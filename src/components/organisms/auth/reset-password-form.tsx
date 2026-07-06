"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";

import {
  updatePasswordAction,
  type AuthState,
} from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PasswordInput } from "@/components/molecules/password-input";

export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    updatePasswordAction,
    null,
  );

  const errorText =
    state && "error" in state
      ? state.error === "mismatch"
        ? t("passwordsMismatch")
        : t("resetError")
      : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{t("resetPasswordTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">{t("newPassword")}</Label>
            <PasswordInput
              id="password"
              name="password"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm">{t("confirmPassword")}</Label>
            <PasswordInput
              id="confirm"
              name="confirm"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
          {errorText ? (
            <p className="text-sm text-destructive">{errorText}</p>
          ) : null}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "…" : t("updatePasswordCta")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
